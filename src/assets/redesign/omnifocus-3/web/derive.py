"""Derive editorial web variants from approved SVG masters; never modify masters.

Run with: python3 src/assets/redesign/omnifocus-3/web/derive.py
Only redundant editorial framing is removed. Diagram geometry remains unchanged.
"""
from pathlib import Path
from copy import deepcopy
import xml.etree.ElementTree as ET

ET.register_namespace('', 'http://www.w3.org/2000/svg')
SVG = '{http://www.w3.org/2000/svg}'
DIRECTORY = Path(__file__).resolve().parent
VARIANTS = {
    'omnifocus-tag-density-refined': '96 230 1280 526',
    'omnifocus-forecast-integration': '48 266 1008 518',
}
FRAMING_RULES = {'M64 228H1376', 'M64 785H1376', 'M64 723H1376'}

for stem, viewbox in VARIANTS.items():
    root = ET.fromstring((DIRECTORY.parent / f'{stem}.svg').read_text())
    diagram = root.find(SVG + 'g')
    for node in list(diagram):
        kind = node.tag.removeprefix(SVG)
        y = float(node.get('y', '-1'))
        redundant_text = kind == 'text' and (
            y < 220 or y >= 800 or node.text in {'01', '02', '03'}
        )
        framing_rule = kind == 'path' and node.get('d') in FRAMING_RULES
        if redundant_text or framing_rule:
            diagram.remove(node)
        elif stem == 'omnifocus-tag-density-refined' and node.get('d') in {'M64 413H1376', 'M64 606H1376'}:
            node.set('class', 'editorial-row-rule')
    if stem == 'omnifocus-tag-density-refined':
        # Fit only the annotation column inside the page's 65ch measure.
        # Keep task rows, braces, icons and the overall illustration scale intact.
        annotations = [node for node in diagram if node.tag == SVG + 'text' and node.get('x') == '850']
        for node in annotations:
            node.set('x', '800')
            if node.get('font-size') == '28':
                node.set('font-size', '24')
        reflow = {
            '507': ('507', 'Wrapping tags increases'),
            '536': ('531', 'row height and reduces'),
            '729': ('724', 'additional tags without'),
        }
        for node in annotations:
            if node.get('y') in reflow:
                y, text = reflow[node.get('y')]
                node.set('y', y)
                node.text = text
        for y, text in [('555', 'outline density.'), ('748', 'wrapping.')]:
            node = deepcopy(next(node for node in annotations if node.get('font-size') == '21'))
            node.set('y', y)
            node.text = text
            diagram.append(node)
    if stem == 'omnifocus-forecast-integration':
        # Remove unused row width, keeping the comparison contents at their
        # original scale. Move the second column into the recovered space.
        right_column = ET.Element(SVG + 'g', {'transform': 'translate(-168 0)'})
        for node in list(diagram):
            if node.tag == SVG + 'rect' and node.get('width') in {'628', '626'}:
                node.set('width', str(int(node.get('width')) - 168))
            if node.tag == SVG + 'path' and 'h626' in node.get('d', ''):
                node.set('d', node.get('d').replace('h626', 'h458'))
            x = float(node.get('x', node.get('cx', '-1')))
            path_x = float(node.get('d', 'M-1').split()[0][1:]) if node.tag == SVG + 'path' else -1
            if x >= 748 or path_x >= 748:
                diagram.remove(node)
                right_column.append(node)
        for group, lines in [
            (diagram, ["Compare two lists to understand", "the day's sequence."]),
            (right_column, ['See events and tasks in the', 'order they occur.']),
        ]:
            description = next(node for node in group if node.tag == SVG + 'text' and node.get('y') == '684')
            description.text = lines[0]
            continuation = deepcopy(description)
            continuation.set('y', '714')
            continuation.text = lines[1]
            group.append(continuation)
        diagram.append(right_column)
    for node in list(root):
        if node.tag == SVG + 'rect' and node.get('width') == '1440':
            root.remove(node)
    root.set('viewBox', viewbox)
    dimensions = viewbox.split()
    root.set('width', dimensions[2])
    root.set('height', dimensions[3])
    (DIRECTORY / f'{stem}-web.svg').write_text(ET.tostring(root, encoding='unicode'))
