const checkboxes =    ["steer_invert",  "drive_invert", "left_invert", "right_invert"];
const values =        ["steer_speed",   "drive_speed", "drive_factor", "rotate_factor", "turn_factor"];
const radiobuttons =  ["steer_channel", "drive_channel", "left_channel", "right_channel"];
const COOKIE_EXT_DAYS = 364;
const COOKIE_PREFIX = "circuit_cube_";

function enableSleepLock(){
    // playing video avoids disabling screen and limiting activity of browser, which spoils Bluetooth communication
    let video = document.getElementById('sleep_lock');
    video.play();
}

function disableSleepLock(){
    let video = document.getElementById('sleep_lock');
    video.pause();
}

function delay(time) {
    return new Promise(resolve => setTimeout(resolve, time));
}

function terminal_write(str) {
    var textarea = document.getElementById('terminal');
    textarea.value += str;
    textarea.scrollTop = textarea.scrollHeight;
}

function terminal_writeln(str) {
    terminal_write(str + '\n');
}

function inc(id, by=5){
    let input = document.getElementById(id);
    input.value = Math.min(parseInt(input.value) + by, 255);
    input.onchange();
}

function dec(id, by=5){
    let input = document.getElementById(id);
    input.value = Math.max(0, parseInt(input.value) - by)
    input.onchange();
}

function toggleTerminal(){
    let terminal = document.getElementById("terminal");
    if (terminal.style.display === "block") {
        terminal.style.display = "none";
    } else {
        terminal.style.display = "block";
    }
}

function toggleSettings(){
    let settings = document.getElementById("settings");
    if (settings.style.display === "block") {
        settings.style.display = "none";
    } else {
        settings.style.display = "block";
    }
}

function updateControlMode(){
    const mode = document.getElementById("steering_config").value;
    document.getElementById("conventional_steering_settings").hidden = mode !== "conventional_steering";
    document.getElementById("differential_steering_settings").hidden = mode !== "differential_steering";
}

function alreadyTouched(touch){
    if (touch) {
        touchScreen = true;
    } else if (touchScreen){
        return true;
    }
    return false;
}

function openFullscreen(elem) {
    if (elem.requestFullscreen) {
        elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) { /* Safari */
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { /* IE11 */
        elem.msRequestFullscreen();
    }
}

function setCookie(cname, cvalue) {
    const d = new Date();
    d.setTime(d.getTime() + (COOKIE_EXT_DAYS * 24 * 60 * 60 * 1000));
    let expires = "expires="+d.toUTCString();
    document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
}

function getCookie(cname) {
    let name = cname + "=";
    let ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}

function onSetup(){
    setCookie(COOKIE_PREFIX + "steering_config", document.getElementById("steering_config").value);
    checkboxes.forEach(id => {
        setCookie(COOKIE_PREFIX + id, document.getElementById(id).checked);
    });
    values.forEach(id => {
        setCookie(COOKIE_PREFIX + id, document.getElementById(id).value);
    });
    radiobuttons.forEach(name => {
        setCookie(COOKIE_PREFIX + name, document.querySelector(`input[name="${name}"]:checked`).value);
    });
}

function checkBluetooth() {
    if (!navigator.bluetooth) {
        window.alert("WebBluetooth is not available on your browser! Connection with Circuit Cubes or Lego remote is not possible. Use Chrome for Android or Bluefy for iOS")
        return false
    } else {
        return true
    }
}

function onLoad(){
    checkBluetooth();
    const controlMode = document.getElementById("steering_config");
    const savedMode = getCookie(COOKIE_PREFIX + "steering_config");
    if (savedMode === "conventional_steering" || savedMode === "differential_steering") {
        controlMode.value = savedMode;
    }
    updateControlMode();
    let previousMode = controlMode.value;
    controlMode.onchange = () => {
        changeControlMode(previousMode);
        previousMode = controlMode.value;
        updateControlMode();
        onSetup();
    };
    checkboxes.forEach(id => {
        let value = getCookie(COOKIE_PREFIX + id);
        const input = document.getElementById(id);
        if (value != "") {
            input.checked = value === "true";
        }
        input.onchange = onSetup;
    });
    values.forEach(id => {
        let value = getCookie(COOKIE_PREFIX + id);
        const input = document.getElementById(id);
        if (value != "") {
            const number = Number(value);
            if (id.endsWith("_factor") && (!Number.isInteger(number) || number < 0 || number > 255)) {
                terminal_writeln("Invalid saved value for " + id + ": " + value);
            } else {
                input.value = number;
            }
        }
        input.onchange = onSetup;
    });
    radiobuttons.forEach(name => {
        let value = getCookie(COOKIE_PREFIX + name);
        if (value != "") {
            document.querySelector(`input[name="${name}"][value="${value}"]`).click();
        }
    });
    let previousDifferentialChannels = differential_steeringChannels();
    radiobuttons.forEach(name => {
        document.getElementsByName(name).forEach(input => {
            input.onchange = () => {
                if (name === "left_channel" || name === "right_channel") {
                    stopDifferential(previousDifferentialChannels);
                    previousDifferentialChannels = differential_steeringChannels();
                }
                onSetup();
            };
        });
    });
}