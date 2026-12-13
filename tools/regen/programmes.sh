#!/bin/bash
# Programmes officiels 2021 (PTSI, PT) en texte, hors dépôt, dans /home/user/pdf-pt/prog/
# (PDF publiés par l'UPSTI, convertis par pdftotext -layout). Lu par les rédacteurs de la régénération 1A.
set -e
D=/home/user/pdf-pt/prog; mkdir -p "$D"; cd "$D"
B=https://www.upsti.fr/static/public/espace-etudiants/programmes/2021
for f in PTSI/PTSI_PhysiqueChimie PTSI/PTSI_Mathematiques PTSI/PTSI_SciencesIndustrielles PTSI/PTSI_InformatiqueCommune \
         PT/PT_PhysiqueChimie PT/PT_Mathematiques PT/PT_SciencesIndustrielles PT/PT_InformatiqueCommune; do
  [ -s "$(basename $f).pdf" ] || curl -sS -f -o "$(basename $f).pdf" "$B/$f.pdf"
done
pdftotext -layout PTSI_PhysiqueChimie.pdf ptsi.txt
pdftotext -layout PT_PhysiqueChimie.pdf phys.txt
pdftotext -layout PTSI_Mathematiques.pdf ptsi_maths.txt
pdftotext -layout PT_Mathematiques.pdf maths.txt
pdftotext -layout PT_SciencesIndustrielles.pdf si.txt
pdftotext -layout PTSI_InformatiqueCommune.pdf info.txt
pdftotext -layout PT_InformatiqueCommune.pdf info_pt.txt
ls -la "$D"/*.txt
