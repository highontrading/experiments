"""Night 9 helpers: the 1979 full bus."""
FULL = [("sakhu", -1, 2, 0.25, "fear"), ("masterji", 1, 2, 0.7, "fear"), ("soldier", -1, 3, 0.75, "fear"),
        ("bride", 1, 3, 0.3, "terror"), ("groom", 1, 3, 0.8, "fear"), ("drummer", -1, 4, 0.4, "fear"),
        ("sakhu", -1, 6, 0.5, "fear"), ("masterji", 1, 5, 0.5, "fear"), ("soldier", -1, 5, 0.6, "fear"),
        ("drummer", 1, 6, 0.5, "fear")]


def press_photo(t, lt):
    """screen overlay: the 1979 press photograph look (halftone dot screen, paper edge) over a sepia shot"""
    pat = ('<pattern id="ht9" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
           '<circle cx="5" cy="5" r="2.3" fill="#000" fill-opacity="0.32"/></pattern>')
    return (f'<defs>{pat}</defs><rect x="0" y="0" width="1080" height="1920" fill="url(#ht9)"/>'
            '<rect x="14" y="14" width="1052" height="1892" fill="none" stroke="#1E1510" stroke-width="10"/>'
            '<rect x="0" y="0" width="1080" height="1920" fill="none" stroke="#DCD2B6" stroke-width="28"/>')
