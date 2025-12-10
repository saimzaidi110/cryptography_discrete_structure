// ==========================================================
//  NUMBER + SYMBOL MAPPING
// ==========================================================
function charToNum(ch) {
    if (ch === " ") return 0;

    let upper = ch.toUpperCase();
    if (upper >= "A" && upper <= "Z")
        return upper.charCodeAt(0) - 64;

    let symbols = {
        "!": 27, "@": 28, "#": 29, "$": 30, "%": 31,
        "^": 32, "&": 33, "*": 34, "(": 35, ")": 36,
        "-": 37, "+": 38, "=": 39, "?": 40, "~": 41
    };

    return symbols[ch] || 0;
}

function numToChar(num) {
    if (num === 0) return " ";

    if (num >= 1 && num <= 26)
        return String.fromCharCode(num + 64);

    let symbols = {
        27: "!", 28: "@", 29: "#", 30: "$", 31: "%",
        32: "^", 33: "&", 34: "*", 35: "(", 36: ")",
        37: "-", 38: "+", 39: "=", 40: "?", 41: "~"
    };

    return symbols[num] || "~";
}


// ==========================================================
// 1) CAESAR CIPHER – ENCRYPT
// ==========================================================
function caesarEncrypt(text) {
    let r = "";
    for (let ch of text) {
        let n = charToNum(ch);
        let e = n + 1;
        r += numToChar(e);
    }
    return r;
}


// ==========================================================
// CAESAR DECRYPT – FULLY FIXED
// ==========================================================
function caesarDecrypt(text) {
    const CANDIDATES = " ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()-+=?~";
    let result = "";

    for (let encCh of text) {
        let found = " ";
        for (let origCh of CANDIDATES) {
            if (caesarEncrypt(origCh) === encCh) {
                found = origCh;
                break;
            }
        }
        result += found;
    }
    return result;
}


// ==========================================================
// 2) MATRIX CIPHER – ENCRYPT  (A = [[1,0],[1,2]])
// ==========================================================
function matrixEncrypt(text) {
    let nums = [];
    for (let ch of text) nums.push(charToNum(ch));

    if (nums.length % 2 !== 0) nums.push(0);

    let out = "";

    for (let i = 0; i < nums.length; i += 2) {
        let x1 = nums[i];
        let x2 = nums[i + 1];

        let e1 = x1;
        let e2 = x1 + 2 * x2;

        out += numToChar(e1);
        out += numToChar(e2);
    }

    return out;
}


// ==========================================================
// MATRIX DECRYPT – 100% MATCHING YOUR NOTEBOOK
// ==========================================================
function matrixDecrypt(text) {
    const PLAINTEXT_CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result = "";

    if (text.length % 2 !== 0) text += " ";

    for (let i = 0; i < text.length; i += 2) {
        let encPair = text[i] + text[i + 1];
        let foundPair = "  ";

        outer:
        for (let ch1 of PLAINTEXT_CHARS) {
            for (let ch2 of PLAINTEXT_CHARS) {
                let trial = matrixEncrypt(ch1 + ch2).substring(0, 2);
                if (trial === encPair) {
                    foundPair = ch1 + ch2;
                    break outer;
                }
            }
        }

        result += foundPair;
    }

    return result;
}


// ==========================================================
// UI BUTTON FUNCTIONS
// ==========================================================
function doCaesar() {
    let msg = document.getElementById("message").value.toUpperCase();
    document.getElementById("encrypted").innerText = caesarEncrypt(msg);
}

function undoCaesar() {
    let msg = document.getElementById("encrypted").innerText;
    document.getElementById("decrypted").innerText = caesarDecrypt(msg);
}

function doMatrix() {
    let msg = document.getElementById("message").value.toUpperCase();
    document.getElementById("encrypted").innerText = matrixEncrypt(msg);
}

function undoMatrix() {
    let msg = document.getElementById("encrypted").innerText;
    document.getElementById("decrypted").innerText = matrixDecrypt(msg);
}


// ==========================================================
// SAVE TO DATABASE (MONGODB ATLAS)
// ==========================================================
function saveToDB(cipherName) {
    let data = {
        original: document.getElementById("message").value,
        encrypted: document.getElementById("encrypted").innerText,
        decrypted: document.getElementById("decrypted").innerText,
        cipher: cipherName
    };

    fetch("http://localhost:3000/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
        .then(res => res.text())
        .then(msg => alert(msg))
        .catch(err => alert("Error saving to DB"));
}
