'use client';

import { useRouter } from 'next/navigation';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import rulesData from '../../data/rules.json';
import { getCachedPlants, loadPlants } from '../data/plantsLoader.ts';
import { generateBioFencePlan } from '../engine/recommend.ts';
import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import type {
  PerimeterUnit,
  RecommendationResult,
  RulesConfig,
  SecondaryBenefit,
  SoilType,
  ThinaiInput,
  ThreatType,
  UserInput,
  WaterAvailability,
} from '../types/index.ts';
import { scheduleIdleWork } from '../utils/idleSchedule.ts';
import { prefetchDashboard, prefetchWizard } from '../utils/prefetch.ts';

export const CANONICAL_RULES = rulesData as RulesConfig;

export const DEFAULT_INPUT: UserInput = {
  thinai: 'Kurinji',
  soil: 'Gravelly',
  water: 'Moderate',
  threats: ['Elephants', 'Wild_Boar'],
  benefits: ['Medicinal'],
  perimeter: {
    value: 835,
    unit: 'feet',
  },
};

const STORAGE_INPUT_KEY = 'uyir-veli:input';
const MIN_PERIMETER = 1;
const MAX_PERIMETER = 1_000_000;

function sanitizePerimeter(rawVal: unknown): number | null {
  if (typeof rawVal !== 'number' || !Number.isFinite(rawVal)) return null;
  if (rawVal < MIN_PERIMETER || rawVal > MAX_PERIMETER) return null;
  return rawVal;
}

const VALID_THINAIS = new Set<ThinaiInput>([
  'Kurinji',
  'Mullai',
  'Marutham',
  'Neithal',
  'Paalai',
  'Unknown',
]);
const VALID_SOILS = new Set<SoilType>([
  'Red_Soil',
  'Black_Soil',
  'Alluvial_Clay',
  'Sandy_Saline',
  'Gravelly',
]);
const VALID_WATER = new Set<WaterAvailability>([
  'Zero_Rainfed',
  'Low',
  'Moderate',
  'High_Waterlogged',
]);
const VALID_THREATS = new Set<ThreatType>([
  'Elephants',
  'Wild_Boar',
  'Cattle_Goats',
  'Small_Animals_Birds',
  'Wind_Erosion',
  'Fire',
  'Insect_Pests',
  'Trespassers',
]);
const VALID_BENEFITS = new Set<SecondaryBenefit>([
  'Fodder',
  'Timber_Income',
  'Fruit_Edible',
  'Green_Manure',
  'Medicinal',
  'Bee_Forage',
  'Fuelwood',
  'Zero_Maintenance',
]);

function parseSharedInputFromUrl(): UserInput | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const thinai = params.get('thinai') as ThinaiInput | null;
  const soil = params.get('soil') as SoilType | null;
  const water = params.get('water') as WaterAvailability | null;
  if (
    !thinai ||
    !soil ||
    !water ||
    !VALID_THINAIS.has(thinai) ||
    !VALID_SOILS.has(soil) ||
    !VALID_WATER.has(water)
  ) {
    return null;
  }

  const threats = (params.get('threats') ?? '')
    .split(',')
    .filter((item): item is ThreatType => VALID_THREATS.has(item as ThreatType));
  if (threats.length === 0) return null;

  const benefits = (params.get('benefits') ?? '')
    .split(',')
    .filter((item): item is SecondaryBenefit =>
      VALID_BENEFITS.has(item as SecondaryBenefit)
    );
  const rawVal = Number(params.get('p'));
  const rawUnit = params.get('u') as PerimeterUnit | null;
  const unit: PerimeterUnit = rawUnit === 'meters' ? 'meters' : 'feet';
  const value = sanitizePerimeter(rawVal) ?? 835;

  return {
    thinai,
    soil,
    water,
    threats,
    benefits,
    perimeter: { value, unit },
  };
}

function loadSavedInput(): UserInput {
  if (typeof window === 'undefined') return DEFAULT_INPUT;
  try {
    const raw = window.localStorage.getItem(STORAGE_INPUT_KEY);
    if (!raw) return DEFAULT_INPUT;
    const parsed = JSON.parse(raw) as Partial<UserInput>;
    const sanitizedPerimeter = sanitizePerimeter(parsed?.perimeter?.value);
    if (
      parsed &&
      parsed.thinai &&
      VALID_THINAIS.has(parsed.thinai) &&
      parsed.soil &&
      VALID_SOILS.has(parsed.soil) &&
      parsed.water &&
      VALID_WATER.has(parsed.water) &&
      Array.isArray(parsed.threats) &&
      Array.isArray(parsed.benefits) &&
      parsed.perimeter &&
      sanitizedPerimeter !== null &&
      (parsed.perimeter.unit === 'feet' || parsed.perimeter.unit === 'meters')
    ) {
      const threats = parsed.threats.filter((item): item is ThreatType =>
        VALID_THREATS.has(item)
      );
      const benefits = parsed.benefits.filter(
        (item): item is SecondaryBenefit => VALID_BENEFITS.has(item)
      );
      return {
        thinai: parsed.thinai,
        soil: parsed.soil,
        water: parsed.water,
        threats,
        benefits,
        perimeter: {
          value: sanitizedPerimeter,
          unit: parsed.perimeter.unit,
        },
      };
    }
  } catch {
    // Fallback to default input if storage is corrupted
  }
  return DEFAULT_INPUT;
}

interface AppStateContextValue {
  wizardStep: 1 | 2;
  setWizardStep: (step: 1 | 2) => void;
  userInput: UserInput;
  setUserInput: React.Dispatch<React.SetStateAction<UserInput>>;
  plan: RecommendationResult | null;
  isOnline: boolean;
  swReady: boolean;
  selectThinai: (thinai: ThinaiInput) => void;
  generatePlan: () => void;
  ensurePlanLoaded: () => void;
  startOver: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const router = useRouter();
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [userInput, setUserInput] = useState<UserInput>(DEFAULT_INPUT);
  const [plan, setPlan] = useState<RecommendationResult | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const isOnline = useOnlineStatus();
  const { swReady } = usePWAInstall();
  const userInputRef = useRef(userInput);
  userInputRef.current = userInput;

  useEffect(() => {
    let cancelled = false;
    const sharedUrlInput = parseSharedInputFromUrl();
    const isAutostart =
      new URLSearchParams(window.location.search).get('autostart') === '1';

    if (sharedUrlInput || isAutostart) {
      const bootInput = sharedUrlInput ?? DEFAULT_INPUT;
      setUserInput(bootInput);
      void loadPlants().then((plants) => {
        if (cancelled) return;
        setPlan(generateBioFencePlan(bootInput, plants, CANONICAL_RULES));
        router.replace('/blueprint/');
      });
    } else {
      setUserInput(loadSavedInput());
    }

    setHydrated(true);

    const cancelIdlePrefetch =
      !sharedUrlInput && !isAutostart
        ? scheduleIdleWork(() => {
            prefetchWizard();
            prefetchDashboard();
          }, 1500)
        : () => {};

    return () => {
      cancelled = true;
      cancelIdlePrefetch();
    };
  }, [router]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_INPUT_KEY, JSON.stringify(userInput));
    } catch {
      // Ignore storage failures
    }
  }, [userInput, hydrated]);

  const selectThinai = useCallback(
    (thinai: ThinaiInput) => {
      setUserInput((prev) => {
        if (thinai === 'Unknown') {
          return {
            ...prev,
            thinai: 'Unknown',
            soil: 'Red_Soil',
            water: 'Low',
          };
        }
        const meta = CANONICAL_RULES.thinais[thinai];
        return {
          ...prev,
          thinai,
          soil: meta.default_soil,
          water: meta.default_water,
        };
      });
      setWizardStep(1);
      router.push('/wizard/');
    },
    [router]
  );

  const generatePlan = useCallback(() => {
    const cachedPlants = getCachedPlants();
    if (cachedPlants) {
      const generated = generateBioFencePlan(
        userInputRef.current,
        cachedPlants,
        CANONICAL_RULES
      );
      setPlan(generated);
      router.push('/blueprint/');
      return;
    }

    void loadPlants().then((plants) => {
      const generated = generateBioFencePlan(
        userInputRef.current,
        plants,
        CANONICAL_RULES
      );
      setPlan(generated);
      router.push('/blueprint/');
    });
  }, [router]);

  const ensurePlanLoaded = useCallback(() => {
    const current = userInputRef.current;
    const cachedPlants = getCachedPlants();
    if (cachedPlants) {
      setPlan(generateBioFencePlan(current, cachedPlants, CANONICAL_RULES));
      return;
    }
    void loadPlants().then((plants) => {
      setPlan(generateBioFencePlan(userInputRef.current, plants, CANONICAL_RULES));
    });
  }, []);

  const startOver = useCallback(() => {
    setUserInput({
      thinai: 'Unknown',
      soil: 'Red_Soil',
      water: 'Low',
      threats: [],
      benefits: [],
      perimeter: { value: 835, unit: 'feet' },
    });
    setPlan(null);
    setWizardStep(1);
    router.push('/');
  }, [router]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      wizardStep,
      setWizardStep,
      userInput,
      setUserInput,
      plan,
      isOnline,
      swReady,
      selectThinai,
      generatePlan,
      ensurePlanLoaded,
      startOver,
    }),
    [
      wizardStep,
      userInput,
      plan,
      isOnline,
      swReady,
      selectThinai,
      generatePlan,
      ensurePlanLoaded,
      startOver,
    ]
  );

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
