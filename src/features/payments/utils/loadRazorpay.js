let razorpayPromise = null;

const loadRazorpay = () => {

    if (window.Razorpay) {
        return Promise.resolve(true);
    }

    if (razorpayPromise) {
        return razorpayPromise;
    }

    razorpayPromise = new Promise((resolve) => {

        const script = document.createElement("script");

        script.src =
            "https://checkout.razorpay.com/v1/checkout.js";

        script.async = true;

        script.onload = () => {
            resolve(Boolean(window.Razorpay));
        };

        script.onerror = () => {
            script.remove();
            resolve(false);
        };

        document.body.appendChild(script);
    }).then((loaded) => {

        if (!loaded) {
            razorpayPromise = null;
        }

        return loaded;
    });

    return razorpayPromise;
};

export default loadRazorpay;