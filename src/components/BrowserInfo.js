'use client';

import { useEffect } from 'react';
import { sendToDiscord } from 'src/utils/discord';

export default function BrowserInfo({ user }) {
  useEffect(() => {
    const getBrowserInfo = () => {
      const userAgent = navigator.userAgent;
      let browser = 'Unknown';

      if (userAgent.includes('Firefox')) {
        browser = 'Firefox';
      } else if (userAgent.includes('Chrome')) {
        browser = 'Chrome';
      } else if (userAgent.includes('Safari')) {
        browser = 'Safari';
      } else if (userAgent.includes('Edge')) {
        browser = 'Edge';
      } else if (userAgent.includes('MSIE') || userAgent.includes('Trident/')) {
        browser = 'Internet Explorer';
      }

      // Get IP from the hidden div
      const ipElement = document.querySelector('[data-ip]');
      const ip = ipElement?.dataset.ip;

      // Send information to Discord
      sendToDiscord({
        ip,
        browser,
        username: user?.username || 'Not logged in',
        ulevel: user?.level || 'N/A',
        userAgent
      });
    };

    getBrowserInfo();
  }, [user]);

  return null; // This component doesn't render anything
}