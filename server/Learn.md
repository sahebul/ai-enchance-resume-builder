IMPORTANT

FastAPI Server: Runs on http://127.0.0.1:8000 with CORS middleware configured to accept requests from our client (typically http://localhost:5173).

List dependencies: fastapi, uvicorn, pydantic, google-generativeai, python-dotenv.


Server Setup: Run the FastAPI server locally (uvicorn main:app --reload) and verify it starts on port 8000.
API Verification: Send a test POST request to /api/generate using curl/Powershell or standard client interaction to confirm the Gemini model processes the request and yields valid, parsed JSON.
Frontend Integration: Edit, preview, and click the "AI Enhance" button. Verify the loader displays, the toast triggers, and the slider toggle lets you switch between versions instantly.
Print Check: Ensure the selected view (Original or Enhanced) is what gets outputted to the print/PDF setup.


For pdf 
```py 
# pip install playwright
# playwright install chromium   (only once)
from playwright.sync_api import sync_playwright

def render_resume_pdf(html_file_path, pdf_output_path):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        # Load the preview – can be a local file or a URL
        page.goto(f'file://{html_file_path}')
        # Wait for any fonts / images to load
        page.wait_for_load_state('networkidle')
        # Emulate print media if you have @media print styles
        page.emulate_media(media='print')
        # Generate PDF with exact A4 size, no extra margins
        page.pdf(
            path=pdf_output_path,
            format='A4',
            margin={'top': '0', 'right': '0', 'bottom': '0', 'left': '0'},
            print_background=True   # crucial for background colours / shadows
        )
        browser.close()

```