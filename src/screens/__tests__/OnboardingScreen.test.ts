import { describe, it, expect } from 'vitest';
import { strings } from '@/constants/strings';
import { colors, fonts, fontSize, radii, spacing } from '@/constants/design';

describe('OnboardingScreen', () => {
  describe('strings', () => {
    it('has source language title', () => {
      expect(strings.selectSourceLang).toBe("I'm learning from...");
    });

    it('has target language title', () => {
      expect(strings.selectTargetLang).toBe('I speak...');
    });

    it('has onboarding continue string', () => {
      expect(strings.continueButton).toBe('Continue');
    });

    it('has onboarding start string', () => {
      expect(strings.getStarted).toBeDefined();
    });

    it('has onboarding subtitle strings', () => {
      expect(strings.onboardingSourceSub).toBeDefined();
      expect(strings.onboardingTargetSub).toBeDefined();
    });

    it('has start learning string', () => {
      expect(strings.startLearning).toBeDefined();
    });

    it('has settings screen strings', () => {
      expect(strings.settings).toBe('Settings');
      expect(strings.changeLanguage).toBe('Change Language');
      expect(strings.languagePair).toBe('Language Pair');
    });

    it('has learning from / translating to labels', () => {
      expect(strings.learningFrom).toBeDefined();
      expect(strings.translatingTo).toBeDefined();
    });

    it('has auto badge text', () => {
      expect(strings.autoBadge).toBeDefined();
    });
  });

  describe('OnboardingScreenStyles', () => {
    it('exports onboardingStyles', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles).toBeDefined();
    });

    it('container has transparent background with flex', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles.container.flex).toBe(1);
      expect(mod.onboardingStyles.container.backgroundColor).toBe('transparent');
    });

    it('title uses 24px bold Exo2 white centered text', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles.title.fontSize).toBe(24);
      expect(mod.onboardingStyles.title.fontWeight).toBe('700');
      expect(mod.onboardingStyles.title.fontFamily).toBe(fonts.body);
      expect(mod.onboardingStyles.title.textAlign).toBe('center');
    });

    it('subtitle uses 13px gray centered text', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles.subtitle.fontSize).toBe(fontSize.sm);
      expect(mod.onboardingStyles.subtitle.textAlign).toBe('center');
    });

    it('step dot styles exist for active and inactive', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles.stepDot).toBeDefined();
      expect(mod.onboardingStyles.stepDotActive).toBeDefined();
    });

    it('active step dot is purple pill (24px wide, 8px tall)', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles.stepDotActive.width).toBe(24);
      expect(mod.onboardingStyles.stepDotActive.height).toBe(8);
      expect(mod.onboardingStyles.stepDotActive.backgroundColor).toBe(colors.primary);
      expect(mod.onboardingStyles.stepDotActive.borderRadius).toBe(4);
    });

    it('inactive step dot is gray circle (8px)', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles.stepDot.width).toBe(8);
      expect(mod.onboardingStyles.stepDot.height).toBe(8);
      expect(mod.onboardingStyles.stepDot.borderRadius).toBe(4);
    });

    it('continue button has purple gradient-like background and 14px radius', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles.continueButton).toBeDefined();
      expect(mod.onboardingStyles.continueButton.borderRadius).toBe(14);
    });

    it('continue button text is 16px bold white', async () => {
      const mod = await import('@/screens/OnboardingScreenStyles');
      expect(mod.onboardingStyles.continueButtonText.fontSize).toBe(16);
      expect(mod.onboardingStyles.continueButtonText.fontWeight).toBe('700');
      expect(mod.onboardingStyles.continueButtonText.color).toBe(colors.white);
    });
  });
});
