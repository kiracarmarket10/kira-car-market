if (!firebase.apps.length) {
  firebase.initializeApp({
    apiKey: "AIzaSyAg660FD8Ez6MKVuSO1AZa1ZKS3IhRCvfE",
    authDomain: "eagle-car-market.firebaseapp.com",
    projectId: "eagle-car-market",
    appId: "1:964056290560:web:91e26ee3ef3420291f0fe5"
  });
}

var carAuth = firebase.auth();
var carDb = firebase.firestore();
var carUser = null;
var carSignUp = false;

function carEl(id) { return document.getElementById(id); }
function carHide(el, h) { if (el) el.classList[h ? "add" : "remove"]("hidden"); }

function carSyncUI() {
  if (carEl("authTitle")) carEl("authTitle").textContent = carSignUp ? "ተመዝገብ" : "ግባ";
  carHide(carEl("nameGroup"), !carSignUp);
  if (carEl("authSubmitBtn")) carEl("authSubmitBtn").textContent = carSignUp ? "ተመዝገብ" : "ግባ";
}

carAuth.onAuthStateChanged(function(u) {
  carUser = u;
  carHide(carEl("loginBtn"), !!u);
  ["logoutBtn", "addCarBtn", "myCarsBtn", "userGreeting"].forEach(function(id) {
    carHide(carEl(id), !u);
  });
  if (u && carEl("userGreeting")) {
    carEl("userGreeting").textContent = "ሰላም፣ " + (u.displayName || u.email);
  }
});

if (carEl("loginBtn")) carEl("loginBtn").onclick = function() { carHide(carEl("authModal"), false); };
if (carEl("closeAuth")) carEl("closeAuth").onclick = function() { carHide(carEl("authModal"), true); };
if (carEl("addCarBtn")) carEl("addCarBtn").onclick = function() { carHide(carEl("addCarModal"), false); };
if (carEl("closeAddCar")) carEl("closeAddCar").onclick = function() { carHide(carEl("addCarModal"), true); };
if (carEl("logoutBtn")) carEl("logoutBtn").onclick = function() { carAuth.signOut(); };
if (carEl("toggleAuthMode")) {
  carEl("toggleAuthMode").onclick = function(e) {
    e.preventDefault();
    carSignUp = !carSignUp;
    carSyncUI();
  };
}

if (carEl("authForm")) {
  carEl("authForm").onsubmit = function(e) {
    e.preventDefault();
    var email = carEl("authEmail").value.trim();
    var pass = carEl("authPassword").value;
    var req = carSignUp
      ? carAuth.createUserWithEmailAndPassword(email, pass).then(function(r) {
          var n = carEl("authName").value.trim();
          return n ? r.user.updateProfile({ displayName: n }) : null;
        })
      : carAuth.signInWithEmailAndPassword(email, pass);

    req.then(function() {
      carHide(carEl("authModal"), true);
      e.target.reset();
      carSignUp = false;
      carSyncUI();
    }).catch(function(err) {
      alert(err.message);
    });
  };
}

if (carEl("addCarForm")) {
  carEl("addCarForm").onsubmit = function(e) {
    e.preventDefault();
    if (!carUser) return alert("መጀመሪያ ይግቡ");
    carDb.collection("cars").add({
      title: carEl("carTitle").value.trim(),
      price: Number(carEl("carPrice").value),
      type: carEl("carType").value,
      city: carEl("carCity").value,
      phone: carEl("carPhone").value.trim(),
      image: carEl("carImage").value.trim() || "https://via.placeholder.com/600x400",
      ownerUid: carUser.uid,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(function() {
      carHide(carEl("addCarModal"), true);
      e.target.reset();
    });
  };
}