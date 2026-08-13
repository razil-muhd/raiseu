import pymupdf


def analyze_pdf(pdf_path):
    pdf = pymupdf.open(pdf_path)

    page_count = len(pdf)

    all_text = ""
    total_words = 0
    pages_with_text = 0
    image_count = 0

    fonts = set()
    font_sizes = []
    colors = set()

    layout_issues = []

    for page in pdf:
        page_text = page.get_text()

        if page_text.strip():
            pages_with_text += 1

        all_text += page_text + "\n"
        total_words += len(page_text.split())

        # Count images on the page
        images = page.get_images(full=True)
        image_count += len(images)

        page_data = page.get_text("dict")

        text_blocks = []

        for block in page_data["blocks"]:
            if "lines" not in block:
                continue

            block_has_text = False

            for line in block["lines"]:
                for span in line["spans"]:
                    if span["text"].strip():
                        block_has_text = True

                        fonts.add(span["font"])
                        font_sizes.append(span["size"])
                        colors.add(span["color"])

            if block_has_text:
                text_blocks.append(block)

        # -----------------------------------------
        # Basic layout analysis
        # -----------------------------------------

        page_width = page.rect.width

        left_blocks = 0
        right_blocks = 0

        for block in text_blocks:
            x0 = block["bbox"][0]
            x1 = block["bbox"][2]

            block_center = (x0 + x1) / 2

            if block_center < page_width / 2:
                left_blocks += 1
            else:
                right_blocks += 1

        # Potential multi-column layout
        if left_blocks >= 2 and right_blocks >= 2:
            layout_issues.append(
                f"Page {page.number + 1} may contain a multi-column layout."
            )

    pdf.close()

    unique_font_sizes = sorted(
        set(round(size, 1) for size in font_sizes)
    )

    readability_issues = []

    # -----------------------------------------
    # Text readability checks
    # -----------------------------------------

    if not all_text.strip():
        readability_issues.append(
            "No selectable text could be extracted from the PDF."
        )

    if page_count > 1 and pages_with_text < page_count:
        readability_issues.append(
            "One or more pages contain little or no extractable text."
        )

    if font_sizes and min(font_sizes) < 8:
        readability_issues.append(
            "Some text appears smaller than 8pt."
        )

    if len(fonts) > 4:
        readability_issues.append(
            "Resume uses many different font families."
        )

    if len(unique_font_sizes) > 7:
        readability_issues.append(
            "Resume uses many different font sizes."
        )

    if len(colors) > 4:
        readability_issues.append(
            "Resume uses many different text colors."
        )

    # -----------------------------------------
    # Image analysis
    # -----------------------------------------

    image_issues = []

    if image_count > 0:
        image_issues.append(
            "Images are present in the resume. Review whether important information is contained inside graphics."
        )

    # -----------------------------------------
    # Overall readability status
    # -----------------------------------------

    if readability_issues:
        readability_status = "Needs review"
    else:
        readability_status = "Good"

    return {
        "page_count": page_count,
        "pages_with_text": pages_with_text,
        "total_words": total_words,
        "text_extractable": bool(all_text.strip()),

        "fonts": sorted(fonts),
        "font_sizes": unique_font_sizes,
        "colors": sorted(colors),

        "image_count": image_count,

        "readability_status": readability_status,
        "readability_issues": readability_issues,

        "layout_issues": layout_issues,

        "image_issues": image_issues,
    }

