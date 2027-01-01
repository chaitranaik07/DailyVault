# DailyVault

DailyVault is a personal organizer for notes, reminders, shopping, saved links, documents, expenses, routines and private information.

## Web application (1.0 preview)

This branch includes the static web application: HTML, CSS, JavaScript, local Firebase SDK files and images. No Android source, signing keys or server credentials are included.

- Notes, reminders, shopping and links support optional Firebase account synchronization.
- Documents, Secure Memory, routines, expenses and any imported walking records stay on the device/browser by default. Encrypted backups support transfer.
- The web document scanner accepts camera or image input and creates multi-page PDFs locally.
- Browser reminders can appear while DailyVault is open; delivery from a closed tab is not guaranteed.
- Secret or master PINs are required for revealing secrets in the web app. Web PIN recovery is not implemented; Android biometrics and step sensors are available only in the Android app. The web routine planner does not display pedometer controls.

## Run locally

Use a static HTTP server in this directory (for example, `python -m http.server 8000`) and open `http://localhost:8000`. HTTPS is needed for security-sensitive browser features in production.

## Deployment

The Vercel configuration serves this static directory with no build/install step. Use a preview deployment first. The production Firebase project remains unchanged; authorize the required domain in Firebase Authentication before testing real sign-in. Do not test a preview deployment with important real account data.

The current web privacy policy is available at [privacy.html](privacy.html). [PRIVACY_POLICY.md](PRIVACY_POLICY.md) is retained as the historical policy of the earlier offline-only release.
