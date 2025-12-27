import React, { useState } from 'react';

export function RequestForm() {
  const [request, setRequest] = useState({
    method: 'GET',
    url: '',
    headers: [{ key: '', value: '' }],
    body: '',
    bodyType: 'raw'
  });

  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const httpMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];
  const bodyTypes = ['none', 'raw', 'form-data', 'x-www-form-urlencoded'];

  const handleMethodChange = (method) => {
    setRequest(prev => ({ ...prev, method }));
  };

  const handleUrlChange = (url) => {
    setRequest(prev => ({ ...prev, url }));
  };

  const handleHeaderChange = (index, field, value) => {
    const newHeaders = [...request.headers];
    newHeaders[index][field] = value;
    setRequest(prev => ({ ...prev, headers: newHeaders }));
  };

  const addHeader = () => {
    setRequest(prev => ({
      ...prev,
      headers: [...prev.headers, { key: '', value: '' }]
    }));
  };

  const removeHeader = (index) => {
    if (request.headers.length > 1) {
      const newHeaders = request.headers.filter((_, i) => i !== index);
      setRequest(prev => ({ ...prev, headers: newHeaders }));
    }
  };

  const handleBodyChange = (body) => {
    setRequest(prev => ({ ...prev, body }));
  };

  const handleBodyTypeChange = (bodyType) => {
    setRequest(prev => ({ ...prev, bodyType, body: '' }));
  };

  const sendRequest = async () => {
    if (!request.url) {
      alert('Please enter a URL');
      return;
    }

    setLoading(true);
    try {
      const headers = {};
      request.headers.forEach(header => {
        if (header.key && header.value) {
          headers[header.key] = header.value;
        }
      });

      const options = {
        method: request.method,
        headers
      };

      if (['POST', 'PUT', 'PATCH'].includes(request.method) && request.bodyType !== 'none') {
        if (request.bodyType === 'raw') {
          options.body = request.body;
          if (!headers['Content-Type']) {
            headers['Content-Type'] = 'application/json';
          }
        }
      }

      const startTime = Date.now();
      const res = await fetch(request.url, options);
      const endTime = Date.now();
      
      const responseText = await res.text();
      let responseData;
      
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = responseText;
      }

      setResponse({
        status: res.status,
        statusText: res.statusText,
        headers: Object.fromEntries(res.headers.entries()),
        data: responseData,
        time: endTime - startTime,
        size: new Blob([responseText]).size
      });
    } catch (error) {
      setResponse({
        error: error.message,
        time: 0,
        size: 0
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="request-form">
      {/* Request Section */}
      <div className="request-section">
        <h3>Request</h3>
        
        {/* Method and URL */}
        <div className="request-line">
          <select 
            value={request.method} 
            onChange={(e) => handleMethodChange(e.target.value)}
            className="method-select"
          >
            {httpMethods.map(method => (
              <option key={method} value={method}>{method}</option>
            ))}
          </select>
          
          <input
            type="url"
            placeholder="Enter request URL"
            value={request.url}
            onChange={(e) => handleUrlChange(e.target.value)}
            className="url-input"
          />
          
          <button 
            onClick={sendRequest} 
            disabled={loading}
            className="send-btn"
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>

        {/* Request Tabs */}
        <div className="request-tabs">
          {/* Headers Tab */}
          <div className="tab-content">
            <h4>Headers</h4>
            <div className="headers-section">
              {request.headers.map((header, index) => (
                <div key={index} className="header-row">
                  <input
                    type="text"
                    placeholder="Header key"
                    value={header.key}
                    onChange={(e) => handleHeaderChange(index, 'key', e.target.value)}
                    className="header-input"
                  />
                  <input
                    type="text"
                    placeholder="Header value"
                    value={header.value}
                    onChange={(e) => handleHeaderChange(index, 'value', e.target.value)}
                    className="header-input"
                  />
                  <button 
                    onClick={() => removeHeader(index)}
                    className="remove-btn"
                    disabled={request.headers.length <= 1}
                  >
                    ×
                  </button>
                </div>
              ))}
              <button onClick={addHeader} className="add-header-btn">
                + Add Header
              </button>
            </div>
          </div>

          {/* Body Tab (only for POST, PUT, PATCH) */}
          {['POST', 'PUT', 'PATCH'].includes(request.method) && (
            <div className="tab-content">
              <h4>Body</h4>
              <div className="body-type-selector">
                {bodyTypes.map(type => (
                  <label key={type} className="body-type-option">
                    <input
                      type="radio"
                      name="bodyType"
                      value={type}
                      checked={request.bodyType === type}
                      onChange={(e) => handleBodyTypeChange(e.target.value)}
                    />
                    {type}
                  </label>
                ))}
              </div>
              
              {request.bodyType === 'raw' && (
                <textarea
                  placeholder="Enter raw body content (JSON, XML, text, etc.)"
                  value={request.body}
                  onChange={(e) => handleBodyChange(e.target.value)}
                  className="body-textarea"
                  rows="10"
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Response Section */}
      {response && (
        <div className="response-section">
          <h3>Response</h3>
          
          {response.error ? (
            <div className="response-error">
              <p><strong>Error:</strong> {response.error}</p>
            </div>
          ) : (
            <>
              <div className="response-info">
                <span className={`status ${response.status < 400 ? 'success' : 'error'}`}>
                  {response.status} {response.statusText}
                </span>
                <span className="time">{response.time}ms</span>
                <span className="size">{response.size} bytes</span>
              </div>
              
              <div className="response-headers">
                <h4>Response Headers</h4>
                <pre>{JSON.stringify(response.headers, null, 2)}</pre>
              </div>
              
              <div className="response-body">
                <h4>Response Body</h4>
                <pre className="response-data">
                  {typeof response.data === 'object' 
                    ? JSON.stringify(response.data, null, 2)
                    : response.data
                  }
                </pre>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}