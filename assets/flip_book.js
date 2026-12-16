//Fullscreen Button -->

document.addEventListener("DOMContentLoaded", function () {
    let iframe = document.getElementById("magazineIframe");
    let fullscreenBtn = document.getElementById("fullscreenBtn");

    if (!iframe || !fullscreenBtn) return;

    function requestFullScreen(el) {
        if (el.requestFullscreen) {
            el.requestFullscreen();
        } else if (el.mozRequestFullScreen) { 
            el.mozRequestFullScreen();
        } else if (el.webkitRequestFullscreen) { 
            el.webkitRequestFullscreen();
        } else if (el.msRequestFullscreen) { 
            el.msRequestFullscreen();
        }
    }

    // Show fullscreen on button click
    fullscreenBtn.addEventListener("click", function () {
        requestFullScreen(iframe);
    });
});
