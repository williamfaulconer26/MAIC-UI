import time
import uuid
from playwright.sync_api import sync_playwright, expect

def main():
    print("🎬 Starting visual verification for Revision Video feature...")

    random_suffix = uuid.uuid4().hex[:6]
    email = f"tester_{random_suffix}@example.com"
    username = f"user_{random_suffix}"

    print(f"Generated fresh credentials: {username} ({email})")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Set large viewport for rich details
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()

        try:
            # 1. Navigate to Register page
            print("Going to register page...")
            page.goto("http://localhost:3000/register")
            page.wait_for_timeout(3000)

            # 2. Fill registration form
            print("Registering new test user...")
            page.fill("input[name='email']", email)
            page.fill("input[name='username']", username)
            page.fill("input[name='fullName']", "Test William")
            page.fill("input[name='gradeLevel']", "12")
            page.fill("input[name='password']", "Test123456")
            page.fill("input[name='confirmPassword']", "Test123456")

            page.click("button[type='submit']")

            # Wait for redirect to dashboard
            print("Waiting for dashboard redirect...")
            page.wait_for_url("**/dashboard", timeout=15000)
            page.wait_for_timeout(4000)

            # 3. Click '📹 AI Revision Videos' sidebar link
            print("Clicking AI Revision Videos sidebar navigation item...")
            page.click("text=AI Revision Videos")

            page.wait_for_url("**/revision-video*", timeout=8000)
            page.wait_for_timeout(4000)

            # 6. Click generate button
            print("Clicking 'Generate Revision Video' to run AI/Fallback engine...")
            page.click("button:has-text('Generate Revision Video')")

            page.wait_for_timeout(6000)

            # 7. Capture final result
            print("Capturing final revision video player preview...")
            page.screenshot(path="revision_video_final.png")
            print("✅ Final video player screenshot saved!")

        except Exception as e:
            print(f"❌ Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    main()
