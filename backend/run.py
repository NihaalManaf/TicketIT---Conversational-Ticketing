"""
Development server runner
"""
import uvicorn
import os

if __name__ == "__main__":
    # Get the backend directory path
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        reload_dirs=[os.path.join(backend_dir, "app")],  # Only watch the app directory
        reload_excludes=["venv/*", "*.pyc", "__pycache__/*", ".git/*", "*.pyc"]
    )

