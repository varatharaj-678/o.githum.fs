# Simple Python HTTP Server to serve the game
# This fullfills the "use another language" request!
# Run this file in your terminal to start the game server.

import http.server
import socketserver
import webbrowser
import threading
import time

PORT = 8000

class GameHandler(http.server.SimpleHTTPRequestHandler):
    # Prevent caching so reloading the page always shows the latest code
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    # This prevents the server from logging every single request to the console
    def log_message(self, format, *args):
        pass

class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True

def start_server():
    server_address = ("", PORT)
    ThreadingHTTPServer.allow_reuse_address = True
    with ThreadingHTTPServer(server_address, GameHandler) as httpd:
        print(f"==================================================")
        print(f"🚀 GAME SERVER IS RUNNING!")
        print(f"🎮 Open your browser to: http://localhost:{PORT}")
        print(f"==================================================")
        print("Press Ctrl+C in this terminal to stop the server.")
        httpd.serve_forever()

if __name__ == "__main__":
    # Start the server in a separate thread so we can open the browser automatically
    server_thread = threading.Thread(target=start_server)
    server_thread.daemon = True
    server_thread.start()
    
    # Wait a tiny bit for server to start, then open the browser
    time.sleep(0.5)
    webbrowser.open(f'http://localhost:{PORT}')
    
    # Keep the main thread alive
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nStopping server...")
