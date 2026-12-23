# Connect Instagram (once)

This is the slow part. Claude can guide you step by step: say **"help me connect Instagram"**. Meta sometimes renames its buttons, so tell Claude what you see.

1. **Professional account.** Instagram app → Settings → Account type → switch to Creator or Business. It is free.
2. **Facebook Page.** Create one if you have none and link it to that Instagram account.
3. **Meta app.** Go to developers.facebook.com → My Apps → Create app. Add the use case for managing messaging and content on Instagram, with Facebook Login. The app can stay in development mode, because you only use it for your own account.
4. **Token.** Open Tools → Graph API Explorer, choose your app and add these permissions:
   - `pages_show_list`, `pages_read_engagement`, `instagram_basic`, `instagram_content_publish` (needed)
   - `instagram_manage_insights` (trends and numbers), `instagram_manage_comments` (comments)
   - `business_management` if your Page is in a business portfolio
   Press Generate Access Token and tick your Page and your Instagram account.
5. **App ID and secret.** In your app: App settings → Basic.
6. **Connect.** Open your own terminal (not the chat) and run `node insta.mjs connect` with the full path Claude gives you. Paste the three values there.

Your key is saved in your home folder, in `.instagram-autopilot`. Never send it to anyone and never paste it into a chat. To disconnect, delete that folder and remove the app in your Facebook settings.
