import React, { useEffect } from "react";

function GoogleSignIn({ onSignInSuccess }) {
  useEffect(() => {
    const loadGooglePlatform = () => {
      const script = document.createElement("script");
      script.src = "https://apis.google.com/js/platform.js";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        window.gapi.load("auth2", () => {
          window.gapi.auth2.init({
            client_id: "YOUR_CLIENT_ID.apps.googleusercontent.com",  // Replace with your actual Client ID
            scope: "profile email",
          });
        });
      };
      document.body.appendChild(script);
    };
    loadGooglePlatform();
  }, []);

  const onSignIn = (googleUser) => {
    const id_token = googleUser.getAuthResponse().id_token;
    console.log("ID Token: ", id_token);
    onSignInSuccess(id_token);
  };

  return (
    <div>
      <div
        className="g-signin2"
        data-onsuccess="onSignIn"
        data-theme="dark"
      ></div>
      <script
        dangerouslySetInnerHTML={{
          __html: `
          function onSignIn(googleUser) {
            const id_token = googleUser.getAuthResponse().id_token;
            console.log('Google ID Token:', id_token);
            window.onSignInSuccess(id_token);
          }
          window.onSignInSuccess = (id_token) => {
            console.log('ID Token from window:', id_token);
          };
        `,
        }}
      />
    </div>
  );
}

export default GoogleSignIn;
