@echo off
REM PDF to Text converter wrapper
REM Usage: pdf2txt.bat <pdf_file_path>

python "%~dp0pdf_parser.py" %*
