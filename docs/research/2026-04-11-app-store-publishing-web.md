# Web Research: Publishing an Expo React Native App to Apple App Store and Google Play Store

## Sources Used
WebSearch + WebFetch (multiple queries)

## 1. Apple App Store Requirements

### Developer Account
- **Cost**: $99/year (Apple Developer Program)
- Enterprise program: $299/year (internal distribution only, not needed for App Store)
- Covers unlimited app submissions for iOS, macOS, watchOS, tvOS

### Commission Rates
- Standard: 30% on paid apps and in-app purchases
- Small Business Program: 15% if annual earnings < $1 million
- Subscriptions: drops to 15% after subscriber's first year

### Review Process
- ~90% of submissions reviewed within 24 hours
- Most apps reviewed within 24-48 hours
- Expedited review available for critical bug fixes (typically within 24 hours)

### Common Rejection Reasons for AI/Translation Apps
- **Privacy violations**: Not disclosing data sent to third-party AI services (OpenAI, etc.)
- **Inconsistent metadata**: Privacy policy, app description, onboarding screens, and actual behavior must all match
- **Thin wrapper apps**: Apps that feel like simple wrappers around an API without genuine added value
- **Crashes/performance**: Low tolerance for crashes, freezes, or unresponsive behavior
- **Misleading AI claims**: Overstating or hiding AI capabilities
- **Non-compliant UI**: Deviations from Human Interface Guidelines

## 2. Google Play Store Requirements

### Developer Account
- **Cost**: $25 one-time registration fee (no annual renewal)
- Non-refundable
- Allows unlimited app publishing

### Commission Rates
- Standard: 30% on paid apps/digital goods
- Subscriptions: 15% from day one (regardless of revenue level)
- Small developers (<$1M): 15% on first $1M of annual revenue
- US developers can now offer alternative payment methods (post-Epic ruling)

### Review Process
- Automated + human review
- Typically 1-7 days for new apps
- Updates usually faster
- Policy violations can trigger automatic rejection (outdated SDK/API levels)

### Content Policy (2026)
- Must use Billing Library version 7+ (as of Aug 2025)
- Apps with matchmaking/dating/gambling must block minors
- Strict child safety policies
- Regular policy updates; developers must stay current

## 3. Expo EAS Submit Workflow

### Prerequisites
1. Install EAS CLI: `npm install -g eas-cli`
2. Authenticate: `eas login`
3. Configure app.json with bundle identifiers:
   - iOS: `"ios": {"bundleIdentifier": "com.yourcompany.yourapp"}`
   - Android: `"android": {"package": "com.yourcompany.yourapp"}`

### Build Commands
- iOS: `eas build --platform ios --profile production`
- Android: `eas build --platform android --profile production`

### Submit Commands
- iOS: `eas submit --platform ios`
- Android: `eas submit --platform android`

### Android-Specific Requirements
- Must create a Google Service Account Key
- Must upload your first app manually to Google Play Console (API limitation)
- After first manual upload, EAS Submit handles subsequent submissions

### Apple-Specific Requirements
- Active Apple Developer account
- EAS CLI can handle app signing credentials automatically

### Automated Workflow (Optional)
- Create `.eas/workflows/build-and-submit.yml` for CI/CD
- Auto-builds and submits on commits to main branch
- Run manually with `eas workflow:run build-and-submit.yml`

## 4. Privacy Policy, Terms of Service, and GDPR

### Privacy Policy (REQUIRED for both stores)
- Both Apple and Google require a publicly accessible privacy policy URL
- Must be hosted on your own website (Apple provides no hosting)
- Must be linked both within the app and on the store listing

### What to Include
- Every data point collected, categorized clearly
- How data is collected and all uses
- Links to third-party privacy policies (OpenAI, etc.)
- Data retention periods and deletion procedures
- Security measures (encryption, secure servers)
- GDPR compliance details if applicable
- Change notification procedures

### GDPR Requirements (if serving EU users)
- Explicit consent for non-essential data processing (analytics, advertising)
- Withdrawal mechanism must be as easy as consent granting
- Additional requirements for children under 16 in Europe
- App store consent banners alone are NOT sufficient for GDPR compliance
- Must specify actual third-party data recipients (not generic descriptions)

### Terms of Service
- Not strictly required by either store, but strongly recommended
- Protects you legally, especially for AI-generated content

### Free Privacy Policy Generators
- app-privacy-policy-generator.firebaseapp.com (open source)
- termly.io (free tier)
- termsfeed.com (free tier)
- freeprivacypolicy.com

## 5. App Store Guidelines for AI API Usage

### Apple's AI-Specific Rules (Updated Nov 2025)
- Must name the specific AI service (e.g., "OpenAI", "Anthropic", "Google")
- Must explain what data is shared (messages, images, documents, etc.)
- Must present disclosure BEFORE data collection
- Must allow users to decline while still using basic app features where possible
- Must get explicit user consent before transmitting any personal data to third-party AI

### Consistency is Key
Apple reviewers verify alignment across ALL of these:
- Onboarding screens and permission flows
- App Store metadata descriptions
- Privacy policy content
- App Privacy questionnaire answers
- Actual app behavior during testing
- **If any element does not match, Apple rejects the app**

### Branding Requirements
- Must be clearly distinct from AI provider branding
- Must be transparent about what users are paying for
- Must add genuine value (not just an API wrapper)

### Treat Privacy as a Design Constraint
- Map data flow from day one (what's collected, where it goes, how it's handled)
- Document retention periods and processing locations
- Disclose any data sharing between app extensions or app groups

## 6. Client-Only Apps (No Backend)

- **No backend required for App Store approval**
- Client-only React Native/Expo apps can be approved without a server
- Common rejections are about quality (crashes, metadata, privacy), not architecture
- If your app calls external APIs (like OpenAI), you still need proper disclosure
- Note: Storing API keys client-side is a security risk; a lightweight backend/proxy is recommended for production apps with API keys

## 7. In-App Purchases and Subscriptions

### RevenueCat (Recommended for Expo)
- Most popular solution for Expo/React Native subscriptions
- Install: `react-native-purchases` + `react-native-purchases-ui`
- Manages subscriptions across iOS, Android, and Web from single codebase
- Free tier available (up to $2,500/mo in tracked revenue)
- Handles receipt validation, subscription status, analytics

### Setup Requirements
- Create RevenueCat account
- Connect to App Store Connect and Google Play Console
- Optionally connect Stripe for web payments
- Must use development builds (Expo Go doesn't support in-app purchases)
- RevenueCat includes Preview API Mode for testing in Expo Go

### Platform Commission
- Apple: 30% (or 15% under Small Business Program / after first subscription year)
- Google: 15% on subscriptions from day one; 30% on one-time purchases (15% under small biz)

## 8. TestFlight with Expo

### Basic Workflow
1. Build: `eas build --platform ios --profile production`
2. Submit: `eas submit --platform ios` (uploads to App Store Connect)
3. Processing: Takes ~10-15 minutes in App Store Connect
4. Internal testers: Available immediately after processing
5. External testers: Requires brief Beta App Review first

### Quick Deploy
- `npx testflight` -- one-command shortcut that builds and submits to TestFlight
- Enables distribution for your team's internal testing group

### TestFlight Job Type in EAS Workflows
- Add "Send to TestFlight" directly in release pipelines
- Manages test groups, changelogs, and Beta App Review submission
- No context switching between building and pushing to TestFlight

### TestFlight Limits
- Internal testing: Up to 100 members of your Apple Developer team
- External testing: Up to 10,000 testers
- Builds expire after 90 days

## Practical Checklist for a Solo Developer's First App

### Before You Start
- [ ] Enroll in Apple Developer Program ($99/year)
- [ ] Create Google Play Developer account ($25 one-time)
- [ ] Install EAS CLI and authenticate
- [ ] Set up app.json with proper bundle identifiers

### Before Submission
- [ ] Create and host a privacy policy (use a free generator)
- [ ] If using AI APIs: add explicit disclosure in onboarding
- [ ] If using AI APIs: get user consent before sending data
- [ ] Fill out App Privacy questionnaire (Apple)
- [ ] Fill out Data Safety section (Google)
- [ ] Prepare app screenshots and metadata
- [ ] Test thoroughly on real devices
- [ ] For Android: do first manual upload to Google Play Console

### Submission
- [ ] Build production binaries with EAS Build
- [ ] Submit with EAS Submit
- [ ] Monitor review status in App Store Connect / Google Play Console
- [ ] Respond promptly to any reviewer feedback

### If Monetizing
- [ ] Set up RevenueCat account
- [ ] Configure products in App Store Connect and Google Play Console
- [ ] Use development builds for testing (not Expo Go)
- [ ] Test purchase flows in sandbox/test environments

## Gotchas / Warnings
- Apple requires ALL metadata to be consistent (privacy policy, app description, onboarding, actual behavior) -- any mismatch = rejection
- First Android upload MUST be manual (Google Play API limitation)
- Expo Go cannot test in-app purchases; must use development builds
- Client-side API keys are a security risk; consider a proxy server
- TestFlight builds expire after 90 days
- Google Play requires Billing Library v7+ as of Aug 2025
- GDPR compliance is separate from app store requirements; both must be satisfied
- Apple charges $99 ANNUALLY; forgetting to renew removes your apps from sale

## References
- https://docs.expo.dev/deploy/submit-to-app-stores/
- https://docs.expo.dev/submit/introduction/
- https://docs.expo.dev/submit/ios/
- https://docs.expo.dev/submit/android/
- https://docs.expo.dev/build/setup/
- https://docs.expo.dev/guides/in-app-purchases/
- https://openforge.io/app-store-review-guidelines-2025-essential-ai-app-rules/
- https://appitventures.com/blog/navigating-ai-rejections-app-store-play-store-submissions
- https://twinr.dev/blogs/apple-app-store-rejection-reasons-2025/
- https://blog.despia.com/apple-app-store-guidelines-2025-how-to-make-your-ai-app-compliant-and-better
- https://www.revenuecat.com/docs/getting-started/installation/expo
- https://expo.dev/blog/expo-revenuecat-in-app-purchase-tutorial
- https://expo.dev/changelog/testflight-job-type-for-workflows
- https://docs.expo.dev/build-reference/npx-testflight/
- https://newly.app/articles/app-store-requirements
- https://foresightmobile.com/blog/ios-app-distribution-guide-2026
- https://termsbox.com/blog/mobile-app-privacy-policy-requirements
- https://termly.io/products/privacy-policy-generator/
- https://app-privacy-policy-generator.firebaseapp.com/
- https://splitmetrics.com/blog/google-play-apple-app-store-fees/

---
Web research complete.
