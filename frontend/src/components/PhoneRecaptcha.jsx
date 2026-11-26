
import { useEffect, useRef } from "react";
import { RecaptchaVerifier } from "firebase/auth";
import { auth } from "../Firebase/firebase.config";

const PhoneRecaptcha = ({ onVerifierReady }) => {
    const recaptchaRef = useRef(null);
    const verifierRef = useRef(null);
    const callbackRef = useRef(onVerifierReady);

    useEffect(() => {
        callbackRef.current = onVerifierReady;
    }, [onVerifierReady]);

    useEffect(() => {
        const container = recaptchaRef.current;

        if (!container) return;

        let isMounted = true;
        let verifier = null;

        const setupRecaptcha = async () => {
            try {
                // Prevent duplicate initialization
                if (verifierRef.current) return;

                verifier = new RecaptchaVerifier(
                    auth,
                    container,
                    {
                        size: "normal",

                        callback: () => {
                            console.log("reCAPTCHA verified");
                        },

                        "expired-callback": () => {
                            console.log("reCAPTCHA expired");
                        }
                    }
                );

                verifierRef.current = verifier;

                await verifier.render();

                if (isMounted) {
                    callbackRef.current?.(verifier);
                }

            } catch (error) {
                console.error("reCAPTCHA Error:", error);

                if (verifierRef.current === verifier) {
                    verifierRef.current = null;
                }

                verifier?.clear();
            }
        };

        setupRecaptcha();

        return () => {
            isMounted = false;

            if (verifierRef.current === verifier) {
                verifierRef.current = null;
            }

            if (verifier) {
                verifier.clear();
            }

            container.innerHTML = "";
        };

    }, []);

    return (
        <div
            ref={recaptchaRef}
            id="phone-recaptcha-container"
        />
    );
};

export default PhoneRecaptcha;
