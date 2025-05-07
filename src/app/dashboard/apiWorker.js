self.onmessage = async function(event) {
    if (event.data.type === 'INIT_AUTH') {
      authToken = event.data.token;
      return;
    }
  
    const { action, key, apiUrl, headers = {} } = event.data;
  
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          ...headers,
          'Auth-Token': authToken,
        }
      });
  
      const data = await response.text();
  
      self.postMessage({
        success: response.ok,
        action,
        key,
        data
      });
    } catch (error) {
      self.postMessage({
        success: false,
        action,
        key,
        error: error.message
      });
    }
  };