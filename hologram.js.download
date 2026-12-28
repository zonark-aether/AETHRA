(() => {
    "use strict";

    if (window.AETHRA_HOLOGRAM_API) return;

    const root = document.getElementById("aethraHologram");

    if (!root) {
        console.error("AETHRA Hologram: Container missing.");
        return;
    }

    const config = window.AETHRA_HOLOGRAM_CONFIG;

    if (!config || !config.characters) {
        console.error("AETHRA Hologram: Configuration missing.");
        return;
    }

    const status = root.querySelector(".hologram-status");
    const loading = root.querySelector(".hologram-loading");

    let currentCharacterId = null;
    let requestNumber = 0;
    let isVisible = true;

    try {
        isVisible =
            localStorage.getItem("aethra_character_visible") !== "false";
    } catch (error) {
        console.warn(
            "AETHRA Hologram: Could not read visibility preference.",
            error
        );
    }

    const characterImage = document.createElement("img");

    characterImage.className = "hologram-character-image";
    characterImage.alt = "AETHRA holographic character";

    Object.assign(characterImage.style, {
        position: "absolute",
        width: "100%",
        height: "100%",
        left: "0",
        bottom: "0",
        top: "auto",
        objectFit: "contain",
        objectPosition: "center bottom",
        zIndex: "2",
        pointerEvents: "none",
        transform: "scale(1.4)",
        transformOrigin: "center bottom",
        filter: "drop-shadow(0 0 18px var(--holo-glow, rgba(160,100,255,.5)))",
        opacity: "0",
        transition: "opacity .5s ease"
    });

    root.insertBefore(characterImage, root.firstChild);

    if (getComputedStyle(root).position === "static") {
        root.style.position = "relative";
    }

    const orb = document.createElement("div");

    orb.className = "aethra-fallback-orb";
    orb.setAttribute("role", "img");
    orb.setAttribute("aria-label", "AETHRA energy orb");

    orb.innerHTML = `
        <span class="aethra-fallback-orb-core"></span>
        <span class="aethra-fallback-orb-ring"></span>
        <span class="aethra-fallback-orb-ring ring-two"></span>
    `;

    root.appendChild(orb);

    const style = document.createElement("style");

    style.id = "aethra-hologram-visibility-styles";

    style.textContent = `
        #aethraHologram .hologram-character-image {
            will-change: opacity, transform;
        }

        #aethraHologram .hologram-character-image.holo-visible {
            opacity: .98 !important;
        }

        #aethraHologram .aethra-fallback-orb {
            position: absolute;
            z-index: 3;
            left: 50%;
            top: 48%;
            width: min(42%, 190px);
            aspect-ratio: 1;
            transform: translate(-50%, -50%);
            display: none;
            place-items: center;
            border-radius: 50%;
            pointer-events: none;
            filter: drop-shadow(0 0 20px rgba(166,107,255,.65));
        }

        #aethraHologram.aethra-character-hidden .aethra-fallback-orb {
            display: grid;
        }

        #aethraHologram .aethra-fallback-orb-core {
            position: absolute;
            width: 58%;
            height: 58%;
            border-radius: 50%;
            background: radial-gradient(
                circle at 38% 32%,
                #f2e6ff 0%,
                #c69aff 12%,
                #8a45df 38%,
                #35135f 68%,
                rgba(20,8,40,.1) 76%,
                transparent 78%
            );
            box-shadow:
                0 0 20px #b77cff,
                0 0 48px rgba(147,51,234,.75),
                inset -10px -12px 22px rgba(15,4,35,.7);
            animation: aethraOrbPulse 3s ease-in-out infinite;
        }

        #aethraHologram .aethra-fallback-orb-ring {
            position: absolute;
            width: 92%;
            height: 34%;
            border: 1px solid rgba(205,169,255,.85);
            border-radius: 50%;
            transform: rotate(-28deg);
            box-shadow: 0 0 12px rgba(177,119,255,.6);
            animation: aethraOrbRotate 7s linear infinite;
        }

        #aethraHologram .aethra-fallback-orb-ring.ring-two {
            width: 78%;
            height: 28%;
            transform: rotate(55deg);
            border-color: rgba(128,220,255,.7);
            animation-direction: reverse;
            animation-duration: 9s;
        }

        @keyframes aethraOrbPulse {
            0%, 100% {
                transform: scale(.92);
                filter: brightness(.9);
            }

            50% {
                transform: scale(1.07);
                filter: brightness(1.25);
            }
        }

        @keyframes aethraOrbRotate {
            from { rotate: 0deg; }
            to { rotate: 360deg; }
        }

        @media (prefers-reduced-motion: reduce) {
            #aethraHologram .aethra-fallback-orb-core,
            #aethraHologram .aethra-fallback-orb-ring {
                animation: none !important;
            }
        }
    `;

    document.head.appendChild(style);

    function setStatus(message) {
        if (status) status.textContent = message;
    }

    function setLoading(show) {
        if (loading) {
            loading.classList.toggle("hidden", !show);
        }
    }

    function applyVisibility() {
        root.classList.toggle(
            "aethra-character-hidden",
            !isVisible
        );

        root.setAttribute(
            "data-character-visible",
            String(isVisible)
        );

        characterImage.classList.toggle(
            "holo-visible",
            isVisible && Boolean(characterImage.src)
        );

        characterImage.style.opacity = isVisible ? "" : "0";

        orb.setAttribute("aria-hidden", String(isVisible));

        if (!isVisible) {
            setLoading(false);
            setStatus("ENERGY ORB ACTIVE");
        } else if (currentCharacterId) {
            setStatus("HOLOGRAM ONLINE — " + currentCharacterId);
        }
    }

    function setVisible(visible) {
        isVisible = Boolean(visible);

        try {
            localStorage.setItem(
                "aethra_character_visible",
                String(isVisible)
            );
        } catch (error) {
            console.warn(
                "AETHRA Hologram: Could not save visibility preference.",
                error
            );
        }

        applyVisibility();
    }

    function applyHologramTheme() {
        const styles = getComputedStyle(root);

        const primary =
            styles.getPropertyValue("--holo-primary").trim()
            || "#a66bff";

        const secondary =
            styles.getPropertyValue("--holo-secondary").trim()
            || "#dfcaff";

        root.style.setProperty("--holo-active-primary", primary);
        root.style.setProperty("--holo-active-secondary", secondary);

        characterImage.style.filter =
            `drop-shadow(0 0 14px ${primary})
             drop-shadow(0 0 25px ${secondary})`;
    }

    applyHologramTheme();

    const themeObserver = new MutationObserver(
        applyHologramTheme
    );

    themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["data-aethra-theme"]
    });

    function loadCharacter(characterId) {
        const request = ++requestNumber;

        const details = config.characters[characterId];

        if (!details) {
            setStatus("Character configuration not found.");
            console.error("Unknown character:", characterId);
            return;
        }

        currentCharacterId = characterId;

        characterImage.classList.remove("holo-visible");
        characterImage.style.opacity = "0";

        if (isVisible) {
            setLoading(true);
            setStatus("Loading holographic character...");
        } else {
            setLoading(false);
        }

        const imagePath =
            details.image || `assets/characters/${characterId}.png`;

        const newImage = new Image();

        newImage.onload = () => {
            if (request !== requestNumber) return;

            characterImage.src = imagePath;

            if (isVisible) {
                characterImage.classList.add("holo-visible");
            }

            setLoading(false);
            applyHologramTheme();

            setStatus(
                isVisible
                    ? "HOLOGRAM ONLINE — " + characterId
                    : "ENERGY ORB ACTIVE"
            );
        };

        newImage.onerror = () => {
            if (request !== requestNumber) return;

            setLoading(false);

            setStatus(
                isVisible
                    ? "Character image could not be loaded."
                    : "ENERGY ORB ACTIVE"
            );

            console.error("Image loading failed:", imagePath);
        };

        newImage.src = imagePath;
    }

    function getActiveCharacterId() {
        const active =
            window.AETHRA_CHARACTER_SYSTEM?.getActive();

        return active?.id ||
            active?.characterId ||
            "personal-assistant";
    }

    function syncCharacter() {
        const id = getActiveCharacterId();

        if (id !== currentCharacterId) {
            loadCharacter(id);
        }
    }

    window.addEventListener(
        "aethra:characterChanged",
        syncCharacter
    );

    window.addEventListener(
        "aethra:characterVisibilityChanged",
        event => {
            setVisible(event.detail?.visible !== false);
        }
    );

    const journeyButton =
        document.getElementById("journeyDimensionBtn");

    if (journeyButton) {
        journeyButton.addEventListener("click", () => {
            const existingNavigation =
                document.getElementById("moreBtn");

            if (existingNavigation) {
                existingNavigation.click();
            } else {
                console.error(
                    "AETHRA: Existing dimension navigation not found."
                );
            }
        });
    }

    const resizeObserver = new ResizeObserver(
        applyHologramTheme
    );

    resizeObserver.observe(root);

    function playEmote() {
        return false;
    }

    window.AETHRA_HOLOGRAM_API = {
        playEmote,
        loadCharacter,
        setVisible,
        isVisible: () => isVisible,
        getActiveCharacter: () => currentCharacterId
    };

    applyVisibility();
    syncCharacter();

    setStatus(
        isVisible
            ? "2D Hologram system initialized."
            : "ENERGY ORB ACTIVE"
    );

    console.log("AETHRA 2D Hologram system initialized.");
})();

