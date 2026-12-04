#!/usr/bin/env python3
"""UApp · Dona con IA · Arma los artículos de los reglamentos que Dona puede citar.

Lee reglamentos/*.txt (el cuerpo de cada reglamento, transcrito y revisado contra el PDF original)
y escribe:
  · articulos.json: un artículo por elemento, para las pruebas y para revisar a mano;
  · articulos.sql: los mismos artículos como datos para la tabla public.dona_articulos de Supabase.

Uso: python3 _desarrollo/dona-ia/armar-articulos.py   (sin argumentos; reescribe los dos archivos)
Si cambia un reglamento: se corrige su .txt, se vuelve a correr y se carga articulos.sql en Supabase.
"""
import json, pathlib, re, sys

AQUI = pathlib.Path(__file__).resolve().parent

REGLAMENTOS = {
    'pregrado': {
        'nombre': 'Reglamento General del Estudiante de Pregrado',
        'norma': 'Resolución de Rectoría N° 009/2024, modificada por la N° 283/2024',
    },
    'convivencia': {
        'nombre': 'Reglamento de Conducta y Convivencia de la Comunidad Universitaria',
        'norma': 'Resolución de Rectoría N° 111/2023',
    },
    'validacion': {
        'nombre': 'Reglamento de Validación de Estudios y de Traslados desde otras Universidades',
        'norma': 'Resolución de Rectoría N° 238/2023',
    },
    'organizaciones': {
        'nombre': 'Reglamento de Organizaciones Estudiantiles',
        'norma': 'Resolución de Rectoría N° 275/2024',
    },
    'ia': {
        'nombre': 'Reglamento sobre el Uso de Herramientas de Inteligencia Artificial',
        'norma': 'Resolución de Rectoría N° 220/2023',
    },
    'biblioteca': {
        'nombre': 'Reglamento sobre Bibliotecas',
        'norma': 'Resolución de Rectoría N° 54/2009',
    },
}

# La Res. 283/2024 reemplazó los artículos 21 y 54 del Reglamento del Estudiante (rige desde 2025)
REEMPLAZOS = {
    ('pregrado', '21'): (
        "Artículo 21. Los estudiantes de primer año de programas diurnos deberán cumplir con una asistencia mínima del 70% del total de actividades académicas de la asignatura; los estudiantes de cursos superiores deberán cumplir con una asistencia mínima del 60%.\n"
        "En aquellas asignaturas que consideran un componente práctico, tales como talleres, laboratorios, rotaciones clínicas, o rotaciones de práctica, los estudiantes de programas diurnos deberán evidenciar una asistencia del 100%.\n"
        "Las inasistencias y justificaciones se regirán por lo señalado en los respectivos reglamentos de carrera.\n"
        "Los syllabus podrán establecer diferentes formas de verificación de la participación en las actividades académicas.\n"
        "Los estudiantes de programas vespertinos TECH deberán cumplir con una asistencia mínima presencial en aula del 50% respecto del total de actividades teóricas planificadas en cada asignatura en el período académico que corresponda. La asistencia mínima presencial para actividades académicas del tipo taller, laboratorio, rotación clínica, o rotación de práctica, será de 100%. Los syllabus podrán establecer diferentes formas de verificación de la participación en las actividades académicas.\n"
        "Los estudiantes de programas online de primer año deberán cumplir con una participación mínima del 70% del total de actividades académicas de la asignatura; los estudiantes de cursos superiores deberán cumplir con una participación mínima del 60%. La participación de los estudiantes de programas online se verifica por la conexión oportuna a las actividades sincrónicas sumado a la participación efectiva y oportuna de foros y entrega de evaluaciones.",
        'Texto dado por la Resolución de Rectoría N° 283/2024, desde el período académico 2025.'),
    ('pregrado', '54'): (
        "Artículo 54. La Vicerrectoría Académica con el objeto de facilitar la implementación del presente reglamento, podrá mediante resolución, interpretar, complementar e impartir instructivos.",
        'Texto dado por la Resolución de Rectoría N° 283/2024, desde el período académico 2025.'),
}

# Encabezados que no son parte de ningún artículo
SECCION = re.compile(r'^(T[ÍI]TULO [IVX]+|P[áa]rrafo (Primero|Segundo)|DISPOSICIONES FINALES|NORMAS TRANSITORIAS\.?)$')
SUBTITULOS = {'De la Elección', 'De la Inscripción de las Listas', 'De la votación', 'Aspectos generales', 'Procedimiento'}
LISTA = re.compile(r'^([a-zñ]\)|[ivx]+\.\s|\d+[°.]\s|•|Derechos:|Deberes:)')

def parrafos(lineas):
    """Une las líneas cortadas por el ancho de la página o por un salto del OCR; deja un salto donde
    empieza un párrafo o un literal (a), i., 1°, •)."""
    out, hueco = [], False
    for l in lineas:
        l = l.strip()
        if not l:
            hueco = True; continue
        if not out:
            out.append(l); hueco = False; continue
        prev = out[-1]
        if re.fullmatch(r'[a-zñ]\)|[ivx]+\.', prev):  # un literal solo en su línea: se pega al texto que sigue
            out[-1] = prev + ' ' + l
        elif LISTA.match(l) or (prev[-1] in '.:;' and l[0].isupper()) or (hueco and prev[-1] in '.:;'):
            out.append(l)
        elif prev.endswith('-') and not prev.endswith(' -'):
            out[-1] = prev[:-1] + l
        else:
            out[-1] = prev + ' ' + l
        hueco = False
    return '\n'.join(out).strip()

ROMANOS = re.compile(r'^(T[ÍI]TULO) ([IVX]+)$')

def articulos(clave, texto):
    lineas = texto.splitlines()
    res, actual, seccion, titulo, pend = [], None, '', '', None
    for i, l in enumerate(lineas):
        s = l.strip()
        if SECCION.match(s):
            pend = s; continue
        if pend:  # la línea que sigue a «TÍTULO IV» es su nombre
            if pend.startswith(('TÍTULO', 'TITULO', 'Párrafo', 'Parrafo')):
                m2 = ROMANOS.match(pend)
                if m2:
                    titulo = seccion = f'Título {m2.group(2)} · ' + s.capitalize()
                else:  # un párrafo dentro del título actual
                    seccion = (titulo + ' · ' if titulo else '') + pend.capitalize() + ' · ' + s.capitalize()
                pend = None; continue
            if pend.startswith('NORMAS TRANSITORIAS'):
                break  # las normas transitorias de 2024 ya no rigen
            seccion = pend.capitalize(); pend = None
        if s in SUBTITULOS:
            continue
        m = re.match(r'^Art[ií]culo (\d+)\s*[.:,]\s*(.*)$', s)
        if m:
            if actual: res.append(actual)
            actual = {'numero': m.group(1), 'seccion': seccion, 'lineas': [f'Artículo {m.group(1)}. {m.group(2)}'.rstrip()]}
        elif actual is not None:
            actual['lineas'].append(l)
    if actual: res.append(actual)
    salida = []
    for a in res:
        texto = parrafos(a['lineas'])
        nota = None
        if (clave, a['numero']) in REEMPLAZOS:
            texto, nota = REEMPLAZOS[(clave, a['numero'])]
        texto = re.sub(r'^Artículo \d+\. ?', '', texto)
        r = REGLAMENTOS[clave]
        salida.append({
            'id': f"{clave}-{int(a['numero']):02d}",
            'reglamento': clave,
            'nombre': r['nombre'],
            'norma': r['norma'],
            'articulo': int(a['numero']),
            'seccion': a['seccion'],
            'texto': texto,
            'nota': nota,
        })
    return salida

def sql_texto(s):
    return 'null' if s is None else "'" + s.replace("'", "''") + "'"

def main():
    todos = []
    for clave in REGLAMENTOS:
        txt = (AQUI / 'reglamentos' / f'{clave}.txt').read_text(encoding='utf-8')
        arts = articulos(clave, txt)
        nums = [a['articulo'] for a in arts]
        if len(set(nums)) != len(nums):
            sys.exit(f'{clave}: hay artículos repetidos: {nums}')
        todos += arts
    (AQUI / 'articulos.json').write_text(json.dumps(todos, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    filas = ',\n'.join('  (' + ', '.join([sql_texto(a['id']), sql_texto(a['reglamento']), sql_texto(a['nombre']), sql_texto(a['norma']),
                       str(a['articulo']), sql_texto(a['seccion']), sql_texto(a['texto']), sql_texto(a['nota'])]) + ')' for a in todos)
    sql = ("-- UApp · Dona con IA · Artículos de los reglamentos (lo escribe armar-articulos.py: no editar a mano).\n"
           "-- Se carga en Supabase después de dona-ia.sql. Vuelve a cargar todo: borra y reinserta.\n"
           "begin;\n"
           "delete from public.dona_articulos;\n"
           "insert into public.dona_articulos (id, reglamento, nombre, norma, articulo, seccion, texto, nota) values\n"
           + filas + ";\ncommit;\n")
    (AQUI / 'articulos.sql').write_text(sql, encoding='utf-8')
    for clave in REGLAMENTOS:
        n = [a for a in todos if a['reglamento'] == clave]
        print(f"{clave}: {len(n)} artículos, {sum(len(a['texto']) for a in n)} caracteres")
    print(f'Total: {len(todos)} artículos')

if __name__ == '__main__':
    main()
