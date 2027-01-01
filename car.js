// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAg660FD8Ez6MKVuSO1AZa1ZKS3IhRCvfE",
  authDomain: "eagle-car-market.firebaseapp.com",
  projectId: "eagle-car-market",
  storageBucket: "eagle-car-market.firebasestorage.app",
  messagingSenderId: "964056290560",
  appId: "1:964056290560:web:194c5703e6be8e2b1f0fe5",
  measurementId: "G-0WS8TMX78Y"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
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
    carEl("userGreeting").textContent = "ሰላም፡ " + (u.displayName || u.email);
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

async function compressCarFile(file, maxWidth = 800, quality = 0.7) {
  let workingFile = file;

  const isHeic =
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    /\.heic$/i.test(file.name || "") ||
    /\.heif$/i.test(file.name || "");

  if (isHeic) {
    if (typeof heic2any === "function") {
      const converted = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: 0.85
      });
      const blob = Array.isArray(converted) ? converted[0] : converted;
      workingFile = new File([blob], (file.name || "photo").replace(/\.(heic|heif)$/i, ".jpg"), {
        type: "image/jpeg"
      });
    } else {
      throw new Error("HEIC ፎቶን ለመቀየር library አልተጫነም። JPG ወይም PNG ይጠቀሙ።");
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("ፎቶውን ማንበብ አልተቻለም።"));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error("ፋይሉን ማንበብ አልተቻለም።"));
    reader.readAsDataURL(workingFile);
  });
}

if (carEl("addCarForm")) {
  carEl("addCarForm").onsubmit = async function(e) {
    e.preventDefault();
    if (!carUser) return alert("እባክዎ መጀመሪያ ይግቡ።");

    try {
      const fileInput = carEl("carImageFile");
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      let imageData = "https://via.placeholder.com/600x400";

      if (file) {
        imageData = await compressCarFile(file);
      }

      await carDb.collection("cars").add({
        title: carEl("carTitle").value.trim(),
        price: Number(carEl("carPrice").value),
        type: carEl("carType").value,
        city: carEl("carCity").value,
        phone: carEl("carPhone").value.trim(),
        image: imageData,
        ownerUid: carUser.uid,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      carHide(carEl("addCarModal"), true);
      e.target.reset();
      if (carEl("carImagePreview")) {
        carEl("carImagePreview").style.display = "none";
      }
      alert("መኪናው በትክክል ተመዝግቧል!");
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      alert("መመዝገብ አልተሳካም፡ " + msg);
    }
  };
}
