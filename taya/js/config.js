/* ===========================================================================
   TAYA configuration

   THIS IS THE ONLY FILE YOU EDIT TO DEPLOY.

   Put your Cloudflare Worker URL in assistantEndpoint below, commit, and the
   report assistant works. Nothing else needs changing.

   Do NOT put your Gemini API key here. This file is downloaded by every
   visitor's browser and anything in it is public. The key lives inside the
   Worker, which is why the Worker exists. See docs/ASSISTANT.md.
   =========================================================================== */

window.TAYA_CONFIG = {

  /* ------------------------------------------------------------------
     THE ASSISTANT

     Paste the URL Cloudflare gives you after `npx wrangler deploy`.
     It looks like: https://taya-assistant.your-name.workers.dev

     Leave it as an empty string and the assistant still works, using the
     built-in explainer that runs entirely in the browser. Adding the URL
     upgrades it from canned answers to a real conversation.
     ------------------------------------------------------------------ */
  assistantEndpoint: '',

  /* Which model the Worker should call. The Worker ignores anything not on
     its own allow list, so this cannot be used to run up a bill on a
     different model. */
  assistantModel: 'gemini-2.0-flash',

  /* ------------------------------------------------------------------
     OPTIONAL: research data collection

     Leave null for a static deployment. Sessions then export as a file
     instead of being posted anywhere. See docs/EVALUATION.md.
     ------------------------------------------------------------------ */
  studyEndpoint: null,

  /* ------------------------------------------------------------------
     Site identity, used on the poster and in the QR code.
     Leave empty to use whatever address the page is served from.
     ------------------------------------------------------------------ */
  publicUrl: ''
};
