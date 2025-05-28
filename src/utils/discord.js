async function getIPGeolocation(ip) {
  try {
    // Skip for local IPs
    if (ip === '127.0.0.1' || ip === 'localhost' || ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
      return {
        country: 'Local Network',
        city: 'Local Network',
        region: 'Local Network',
        isp: 'Local Network'
      };
    }

    const response = await fetch(`https://ipapi.co/${ip}/json/`);
    if (!response.ok) {
      throw new Error(`Geolocation API failed: ${response.status}`);
    }

    const data = await response.json();
    return {
      country: data.country_name || 'Unknown',
      city: data.city || 'Unknown',
      region: data.region || 'Unknown',
      isp: data.org || 'Unknown'
    };
  } catch (error) {
    console.error('Error fetching geolocation:', error);
    return {
      country: 'Unknown',
      city: 'Unknown',
      region: 'Unknown',
      isp: 'Unknown'
    };
  }
}

export async function sendToDiscord(data) {
  // Skip sending to Discord during development
  // if (process.env.NODE_ENV === 'development') {
  //   console.log('Discord webhook disabled in development mode');
  //   return;
  // }

  const webhookUrl = process.env.NEXT_PUBLIC_DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.error('Discord webhook URL not found in environment variables please check');
    return;
  }

  try {
    console.log('Sending to Discord:', data);

    // Get geolocation data
    const geoData = await getIPGeolocation(data.ip);
console.log(geoData);

    const payload = {
      embeds: [{
        title: 'New Dashboard Visit',
        color: 0x00ff00,
        fields: [
          {
            name: 'IP Address',
            value: data.ip || 'Unknown',
            inline: true
          },
          {
            name: 'Location',
            value: `${geoData.city}, ${geoData.region}, ${geoData.country}`,
            inline: true
          },
          {
            name: 'ISP',
            value: geoData.isp,
            inline: true
          },
          {
            name: 'Browser',
            value: data.browser || 'Unknown',
            inline: true
          },
          {
            name: 'Username',
            value: data.username || 'Not logged in',
            inline: true
          },
          {
            name: 'User Level',
            value: data.ulevel || 'N/A',
            inline: true
          },
          {
            name: 'User Agent',
            value: data.userAgent || 'Unknown',
            inline: false
          }
        ],
        timestamp: new Date().toISOString()
      }]
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Discord webhook failed: ${response.status} ${response.statusText}`);
    }

    console.log('Successfully sent to Discord');
  } catch (error) {
    console.error('Error sending to Discord:', error);
  }
}