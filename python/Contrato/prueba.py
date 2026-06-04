from docx import Document
from docx.enum.text import WD_COLOR_INDEX
from difflib import SequenceMatcher
from pathlib import Path
from tqdm import tqdm
import shutil
import re


ARCHIVO_ESPEJO = "Contrato espejo.docx"
ARCHIVO_FIRMADO = "Contrato firmado.docx"
SALIDA = "Contrato firmado resaltado.docx"


UMBRAL_SIMILITUD = 0.45
VENTANA_BUSQUEDA = 8


def normalizar_texto(texto):
    texto = texto.replace("\xa0", " ")
    texto = re.sub(r"\s+", " ", texto)
    return texto.strip()


def dividir_en_tokens(texto):
    """
    Divide manteniendo palabras, espacios y signos.
    """
    return re.findall(r"\w+|\s+|[^\w\s]", texto, flags=re.UNICODE)


def obtener_parrafos_documento(documento):
    """
    Obtiene párrafos normales y párrafos dentro de tablas.
    """
    parrafos = []

    for p in documento.paragraphs:
        if normalizar_texto(p.text):
            parrafos.append(p)

    for tabla in documento.tables:
        for fila in tabla.rows:
            for celda in fila.cells:
                for p in celda.paragraphs:
                    if normalizar_texto(p.text):
                        parrafos.append(p)

    return parrafos


def limpiar_parrafo(parrafo):
    """
    Borra el texto del párrafo sin borrar el párrafo.
    """
    for run in parrafo.runs:
        run.text = ""


def similitud(texto1, texto2):
    return SequenceMatcher(
        None,
        normalizar_texto(texto1).lower(),
        normalizar_texto(texto2).lower()
    ).ratio()


def buscar_mejor_parrafo(texto_firmado, parrafos_espejo, indice_aproximado):
    """
    Busca el párrafo del espejo más parecido al párrafo firmado.
    No depende 100% del número de párrafo.
    """

    mejor_parrafo = ""
    mejor_score = 0

    inicio = max(0, indice_aproximado - VENTANA_BUSQUEDA)
    fin = min(len(parrafos_espejo), indice_aproximado + VENTANA_BUSQUEDA + 1)

    candidatos = parrafos_espejo[inicio:fin]

    # Si en la ventana no encuentra bien, busca en todo el contrato.
    if not candidatos:
        candidatos = parrafos_espejo

    for p in candidatos:
        texto_espejo = p.text
        score = similitud(texto_firmado, texto_espejo)

        if score > mejor_score:
            mejor_score = score
            mejor_parrafo = texto_espejo

    if mejor_score < UMBRAL_SIMILITUD:
        for p in parrafos_espejo:
            texto_espejo = p.text
            score = similitud(texto_firmado, texto_espejo)

            if score > mejor_score:
                mejor_score = score
                mejor_parrafo = texto_espejo

    return mejor_parrafo, mejor_score


def resaltar_solo_lo_nuevo_en_firmado(parrafo_firmado, texto_espejo, texto_firmado):
    """
    Resalta en amarillo solamente lo que aparece en el firmado
    y no coincide con el espejo.
    """

    tokens_firmado = dividir_en_tokens(texto_firmado)
    tokens_espejo = dividir_en_tokens(texto_espejo)

    tokens_firmado_comp = [t.lower() if not t.isspace() else t for t in tokens_firmado]
    tokens_espejo_comp = [t.lower() if not t.isspace() else t for t in tokens_espejo]

    matcher = SequenceMatcher(None, tokens_firmado_comp, tokens_espejo_comp)

    limpiar_parrafo(parrafo_firmado)

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        fragmento = "".join(tokens_firmado[i1:i2])

        if not fragmento:
            continue

        run = parrafo_firmado.add_run(fragmento)

        if tag != "equal":
            run.font.highlight_color = WD_COLOR_INDEX.YELLOW


def generar_contrato_resaltado():
    if not Path(ARCHIVO_ESPEJO).exists():
        print(f"No se encontró: {ARCHIVO_ESPEJO}")
        return

    if not Path(ARCHIVO_FIRMADO).exists():
        print(f"No se encontró: {ARCHIVO_FIRMADO}")
        return

    shutil.copy2(ARCHIVO_FIRMADO, SALIDA)

    doc_espejo = Document(ARCHIVO_ESPEJO)
    doc_firmado = Document(SALIDA)

    parrafos_espejo = obtener_parrafos_documento(doc_espejo)
    parrafos_firmado = obtener_parrafos_documento(doc_firmado)

    diferencias = 0

    for i, parrafo_firmado in enumerate(
        tqdm(parrafos_firmado, desc="Resaltando contrato firmado", unit="párrafo")
    ):
        texto_firmado = normalizar_texto(parrafo_firmado.text)

        if not texto_firmado:
            continue

        texto_espejo, score = buscar_mejor_parrafo(
            texto_firmado,
            parrafos_espejo,
            i
        )

        texto_espejo_norm = normalizar_texto(texto_espejo)

        if normalizar_texto(texto_firmado).lower() != texto_espejo_norm.lower():
            diferencias += 1

            resaltar_solo_lo_nuevo_en_firmado(
                parrafo_firmado,
                texto_espejo_norm,
                texto_firmado
            )

    doc_firmado.save(SALIDA)

    print("")
    print("Proceso terminado.")
    print(f"Párrafos revisados: {len(parrafos_firmado)}")
    print(f"Párrafos con diferencias: {diferencias}")
    print(f"Archivo generado: {SALIDA}")


if __name__ == "__main__":
    generar_contrato_resaltado()