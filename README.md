# GATE DA revision guides

One folder per subject. Open the subject's `index.html` in Chrome; everything runs offline from disk.

| Subject | Status |
|---|---|
| [DBMS & Warehousing](dbms/) | Ready: 12 chapters, 463 questions with worked answers |
| [Linear algebra](linear-algebra/) | Coming soon |
| [Machine Learning](machine-learning/) | Ready: 12 chapters, 505 questions with worked answers, 4-page revision sheet |

Progress marks (got it / missed / revisit) are saved in your browser only.

## Get it on Windows

Paste into PowerShell. Run it again later to get new subjects (your progress marks stay, they live in the browser).

```powershell
$zip = "$env:TEMP\gate-da-guides.zip"
curl.exe -fL "https://github.com/SharanTejaKarra/gate-da-guides/archive/refs/heads/main.zip" -o $zip
if ($LASTEXITCODE -eq 0) {
    Expand-Archive -LiteralPath $zip -DestinationPath "$HOME\GATE" -Force -ErrorAction Stop
    Start-Process "$HOME\GATE\gate-da-guides-main\index.html"
}
```

## Lecture-page links

The small `L5C p.37` tags open the GO Classes lecture PDF at that page. The PDFs are not in this repo. If you have the course, copy your `GO Classes` folder (with its `01 - …` to `09 - …` subfolders) into the top level of the unzipped folder, next to `dbms`, and the links work.

For Machine Learning, the source tags open the TAAI notes. Copy your `TAAI Notes` and `TAAI Combat Series` folders into the top level of the unzipped folder, next to `machine-learning`.
