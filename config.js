// Firebase Configuration
// Configuração para o banco de dados Realtime Database

const firebaseConfig = {
    apiKey: "AIzaSyB_SomeApiKey",
    authDomain: "geia-7f713.firebaseapp.com",
    databaseURL: "https://geia-7f713-default-rtdb.firebaseio.com",
    projectId: "geia-7f713",
    storageBucket: "geia-7f713.appspot.com",
    messagingSenderId: "YourMessageSenderId",
    appId: "1:YourAppId:web:YourWebId"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get a reference to the database service
const database = firebase.database();

// Exportar database para uso no main.js
window.db = database;
