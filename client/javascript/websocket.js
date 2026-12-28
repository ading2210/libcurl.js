class CurlWebSocket extends CurlSession {
  constructor(url, protocols=[], options={}) {    
    if (!url.startsWith("wss://") && !url.startsWith("ws://")) {
      throw new SyntaxError("invalid url");
    }
    super();
    
    this.url = url;
    this.protocols = protocols;
    this.options = options;

    this.onopen = () => {};
    this.onerror = () => {};
    this.onmessage = () => {};
    this.onclose = () => {};

    this.connected = false;
    this.recv_loop = null;
    this.http_handle = null;
    this.recv_buffer = [];

    try {
      check_proxy(this.options.proxy);
      this.set_connections(1, 0);
      this.connect();
    }
    catch (e) {
      this.cleanup(true);
      throw e;
    }
  }

  connect() {
    let data_callback = () => {};
    let headers_callback = () => {};
    let finish_callback = (error) => {
      if (error === 0) {
        this.connected = true;
        this.recv_loop = setInterval(() => {
          let data = this.recv();
          if (data !== null) this.onmessage(data);
        }, 0);
        this.onopen();
      }
      else {
        this.cleanup(error);
      }
    };
    let request_options = {
      headers: this.options.headers || {}
    };
    if (this.protocols) {
      if (typeof this.protocols === "string")
        this.protocols = [this.protocols];
      request_options.headers["Sec-Websocket-Protocol"] = this.protocols.join(", ");
    }
    if (this.options.verbose) {
      request_options._libcurl_verbose = 1;
    }

    this.http_handle = this.create_request(this.url, data_callback, finish_callback, headers_callback);
    c_func(Module._http_set_options, [this.http_handle, JSON.stringify(request_options), null, 0]);
    Module._websocket_set_options(this.http_handle);
    if (this.options.proxy) {
      c_func_str(Module._request_set_proxy, [this.http_handle, this.options.proxy]);
    }
    this.start_request(this.http_handle);
  }

  recv() {
    let buffer_size = 64*1024;
    let result_ptr = Module._recv_from_websocket(this.http_handle, buffer_size);
    let data_ptr = Module._get_result_buffer(result_ptr);
    let result_code = Module._get_result_code(result_ptr);
    let result_closed = Module._get_result_closed(result_ptr);
    let returned_data = null;

    //CURLE_OK - data received 
    if (result_code === 0 && !result_closed) {
      let data_size = Module._get_result_size(result_ptr);
      let data_heap = Module.HEAPU8.subarray(data_ptr, data_ptr + data_size);
      let data = new Uint8Array(data_heap);
      
      this.recv_buffer.push(data);
      if (data_size !== buffer_size && !Module._get_result_bytes_left(result_ptr)) { //message finished
        let full_data = merge_arrays(this.recv_buffer);
        let is_text = Module._get_result_is_text(result_ptr)
        this.recv_buffer = [];
        if (is_text) {
          returned_data = new TextDecoder().decode(full_data);
        }
        else {
          returned_data = full_data;
        }
      }
    }
    
    // websocket was cleanly closed by the server
    else if (result_code === 0 && result_closed) {
      this.cleanup();
    }

    //code is not CURLE_AGAIN - an error must have occurred
    else if (result_code !== 81) {
      this.cleanup(result_code);
    }
    
    Module._free(data_ptr);
    Module._free(result_ptr);
    return returned_data;
  }

  cleanup(error=0) {
    if (!this.connected)
      return;
    if (this.recv_loop) 
      clearInterval(this.recv_loop);
    
    super.close();
    this.connected = false;

    if (error) {
      error_msg(`Websocket "${this.url}" encountered error code ${error}: ${get_error_str(error)}`);
      this.onerror(error);
    }
    else {
      this.onclose();
    }
  }

  send(data) {
    let is_text = typeof data === "string";
    if (!this.connected) return;

    if (is_text) {
      data = new TextEncoder().encode(data);
    }
    let data_ptr = allocate_array(data);
    let data_len = data.length;
    Module._send_to_websocket(this.http_handle, data_ptr, data_len, is_text);
    Module._free(data_ptr);
  }

  close() {
    this.cleanup();
  }
}