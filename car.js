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
function compressCarFile(file, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const isHeic =
      file.type === "image/heic" ||
      file.type === "image/heif" ||
     /\.heic$/i.test(file.name || "") || 
     /\.heif$/i.test(file.name || "");
    if (isHeic) {
      reject(new Error("HEIC ፎቶ አይደገፍም። እባክዎ JPG ወይም PNG ፎቶ ይምረጡ።"));
      return;
    }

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
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("ፎቶውን ማንበብ አልተቻለም። ሌላ JPG/PNG ፎቶ ይሞክሩ።"));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error("ፋይሉን ማንበብ አልተቻለም።"));
    reader.readAsDataURL(file);
  });
}

if (carEl("addCarForm")) {
  carEl("addCarForm").onsubmit = async function (e) {
    e.preventDefault();
    if (!carUser) return alert("እባክዎ መጀመሪያ ይግቡ።");

    try {
      const fileInput = carEl("carImageFile");
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      let imageData = "https://via.placeholder.com/600x400";

      if (file) {
        imageData = await compressCarFile(file);
      }

      await carOb.collection("cars").add({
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
