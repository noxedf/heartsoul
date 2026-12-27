if(!navigator.onLine)HSCloud.connect(null,null);else {if(window.firebase)firebase.initializeApp(window.FIREBASE_CONFIG);
HSCloud.connect(window.firebase?.auth(),window.firebase?.firestore());}
