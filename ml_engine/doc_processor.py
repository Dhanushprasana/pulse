import pdfplumber
import easyocr
from PIL import Image
import os
import numpy as np

class DocumentProcessor:
    def __init__(self, languages=['en']):
        """
        Initializes EasyOCR reader. 
        Note: The first run will download the model files (~150MB).
        """
        print(f"Initializing EasyOCR with languages: {languages}")
        self.reader = easyocr.Reader(languages)

    def extract_text(self, file_path):
        """
        Detects file type and extracts text from PDF or Image.
        """
        ext = os.path.splitext(file_path)[1].lower()
        if ext == '.pdf':
            return self._extract_from_pdf(file_path)
        elif ext in ['.png', '.jpg', '.jpeg', '.tiff', '.bmp']:
            return self._extract_from_image(file_path)
        elif ext == '.txt':
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        else:
            raise ValueError(f"Unsupported file extension: {ext}")

    def _extract_from_pdf(self, file_path):
        text = ""
        try:
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
            
            # If no text was extracted, it might be a scanned PDF
            if not text.strip():
                print("Digital text extraction failed, attempting OCR on PDF pages...")
                return self._ocr_pdf(file_path)
                
            return text
        except Exception as e:
            return f"Error extracting from PDF: {str(e)}"

    def _extract_from_image(self, file_path):
        try:
            # EasyOCR can take file path directly or numpy array
            results = self.reader.readtext(file_path, detail=0) # detail=0 returns only text
            return "\n".join(results)
        except Exception as e:
            return f"Error extracting from Image (EasyOCR failure): {str(e)}"

    def _ocr_pdf(self, file_path):
        """
        Uses EasyOCR on PDF pages by converting them to images.
        """
        import fitz  # PyMuPDF
        text = ""
        try:
            print(f"Performing OCR on scanned PDF: {file_path}")
            doc = fitz.open(file_path)
            for page_index in range(len(doc)):
                page = doc.load_page(page_index)
                pix = page.get_pixmap()
                img_data = pix.tobytes("png")
                
                # Use EasyOCR on the image data
                results = self.reader.readtext(img_data, detail=0)
                text += " ".join(results) + "\n"
            
            return text
        except Exception as e:
            return f"OCR Error on PDF: {str(e)}"

if __name__ == "__main__":
    # Test logic
    processor = DocumentProcessor()
    # print(processor.extract_text("path/to/test_image.png"))
