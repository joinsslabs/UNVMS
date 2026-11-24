window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCeXCUNgk4RedN6wymXxQZxxbNMqLWOWzk",
  authDomain: "unhousengvms.com",
  projectId: "unhouse-vms-abj26",
  storageBucket: "unhouse-vms-abj26.firebasestorage.app",
  messagingSenderId: "820309663495",
  appId: "1:820309663495:web:fe56cfa2eae5c5ad942fa2"
};

// Microsoft (Entra ID) sign-in. Turn on after the UN IT team registers the app
// and Microsoft is enabled under Firebase Authentication > Sign-in method.
window.MS_SIGNIN = { enabled: false, tenant: "" };

// Microsoft Teams & Power Automate Webhook Preconfiguration
// Once populated, all compound stations (1, 2, 3, 4) and tablets automatically dispatch
// Adaptive Cards v1.4 out of the box with zero manual UI setup.
window.TEAMS_CONFIG = {
  enabled: true,
  receptionWebhookUrl: "", // Inject UN House Reception Teams webhook here
  securityWebhookUrl: ""   // Optional private UNDSS Security channel webhook
};
