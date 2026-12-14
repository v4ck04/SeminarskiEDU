# Uskladjuje fusnote sa nacinom na koji ih zapisuje sam Microsoft Word:
# 1) u word/settings.xml dodaje <w:footnotePr> i <w:endnotePr> sa separatorima (-1 i 0);
# 2) iz separatorskih fusnota i endnota uklanja oznaku broja (footnoteRef/endnoteRef).
# Upotreba: python3 fusnote_word.py ulaz.docx izlaz.docx
import re, sys, zipfile

src, dst = sys.argv[1:3]
zin = zipfile.ZipFile(src)

def fix_settings(xml):
    if '<w:footnotePr>' not in xml:
        notes = ('<w:footnotePr><w:footnote w:id="-1"/><w:footnote w:id="0"/></w:footnotePr>'
                 '<w:endnotePr><w:endnote w:id="-1"/><w:endnote w:id="0"/></w:endnotePr>')
        assert '<w:compat>' in xml, 'settings.xml bez <w:compat>'
        xml = xml.replace('<w:compat>', notes + '<w:compat>', 1)
    return xml

def fix_separators(xml, kind):
    # u separatorskim beleskama (id -1 i 0) ne sme da stoji broj fusnote
    def strip(m):
        return re.sub(r'<w:r><w:rPr><w:rStyle w:val="(?:Footnote|Endnote)Reference"/></w:rPr><w:%sRef/></w:r>' % kind, '', m.group(0))
    return re.sub(r'<w:%s w:type="(?:separator|continuationSeparator)"[^>]*>.*?</w:%s>' % (kind, kind), strip, xml, flags=re.S)

zout = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
for item in zin.infolist():
    if item.filename.endswith('/'):
        continue
    data = zin.read(item.filename)
    if item.filename == 'word/settings.xml':
        data = fix_settings(data.decode('utf-8')).encode('utf-8')
    elif item.filename == 'word/footnotes.xml':
        data = fix_separators(data.decode('utf-8'), 'footnote').encode('utf-8')
    elif item.filename == 'word/endnotes.xml':
        data = fix_separators(data.decode('utf-8'), 'endnote').encode('utf-8')
    zout.writestr(item, data)
zout.close()
print('fusnote uskladjene sa Word-om:', dst)
