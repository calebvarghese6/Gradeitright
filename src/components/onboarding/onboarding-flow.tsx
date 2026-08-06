"use client";

import { useEffect, useState } from "react";
import { OnboardingProgress } from "~/components/onboarding/onboarding-progress";
import { StepAddClass } from "~/components/onboarding/step-add-class";
import { StepEducation } from "~/components/onboarding/step-education";
import { StepHowItWorks } from "~/components/onboarding/step-how-it-works";
import { StepReady } from "~/components/onboarding/step-ready";
import { StepWelcome } from "~/components/onboarding/step-welcome";
import { Card, CardContent } from "~/components/ui/card";
import type {
  ClassWithDetails,
  EducationLevel,
  TermSystemId,
} from "~/lib/supabase/types";
import { cn } from "~/lib/utils";

const TOTAL_STEPS = 5;
const TRANSITION_MS = 200;

type TransitionPhase = "idle" | "leaving" | "entering";

export function OnboardingFlow({ userId }: { userId: string }) {
  const storageKey = `gradeitright:onboarding-step:${userId}`;
  const [step, setStep] = useState(1);
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [pendingStep, setPendingStep] = useState<number | null>(null);
  const [createdClasses, setCreatedClasses] = useState<ClassWithDetails[]>([]);
  const [educationLevel, setEducationLevel] =
    useState<EducationLevel>("high_school");
  const [termSystem, setTermSystem] = useState<TermSystemId>("quarters");

  useEffect(() => {
    const stored = Number(localStorage.getItem(storageKey));
    if (stored >= 1 && stored <= TOTAL_STEPS) {
      setStep(stored);
    }
  }, [storageKey]);

  useEffect(() => {
    if (phase === "leaving" && pendingStep != null) {
      const timeout = setTimeout(() => {
        setStep(pendingStep);
        localStorage.setItem(storageKey, String(pendingStep));
        setPendingStep(null);
        setPhase("entering");
      }, TRANSITION_MS);
      return () => clearTimeout(timeout);
    }
    if (phase === "entering") {
      const raf = requestAnimationFrame(() => setPhase("idle"));
      return () => cancelAnimationFrame(raf);
    }
  }, [phase, pendingStep, storageKey]);

  function goTo(next: number) {
    setPhase("leaving");
    setPendingStep(next);
  }

  function handleEducationChange(
    nextLevel: EducationLevel,
    nextTermSystem: TermSystemId,
  ) {
    setEducationLevel(nextLevel);
    setTermSystem(nextTermSystem);
  }

  const transitionClass = cn(
    "transition-all duration-200 ease-out",
    phase === "leaving" && "-translate-y-2 opacity-0",
    phase === "entering" && "translate-y-2 opacity-0",
    phase === "idle" && "translate-y-0 opacity-100",
  );

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-4 py-10">
      <div className="flex w-full max-w-md flex-col gap-8">
        <OnboardingProgress step={step} totalSteps={TOTAL_STEPS} />
        <Card>
          <CardContent className={cn("p-6 sm:p-8", transitionClass)}>
            {step === 1 && <StepWelcome onNext={() => goTo(2)} />}
            {step === 2 && (
              <StepEducation
                userId={userId}
                educationLevel={educationLevel}
                termSystem={termSystem}
                onChange={handleEducationChange}
                onNext={() => goTo(3)}
              />
            )}
            {step === 3 && <StepHowItWorks onNext={() => goTo(4)} />}
            {step === 4 && (
              <StepAddClass
                classes={createdClasses}
                termSystem={termSystem}
                onAdd={(cls) => setCreatedClasses((prev) => [...prev, cls])}
                onDone={() => goTo(5)}
                onSkip={() => goTo(5)}
              />
            )}
            {step === 5 && (
              <StepReady
                createdClasses={createdClasses}
                termSystem={termSystem}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
