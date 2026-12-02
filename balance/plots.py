"""Static, exportable figures from the reproducible balance reports."""
from pathlib import Path
import json
import sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import MaxNLocator

REVISION = 'turns' in sys.argv
OUT = Path(__file__).resolve().parent.parent / 'docs' / 'reports'
data = json.loads((OUT / 'dados-finais.json').read_text(encoding='utf-8'))
recruit_count = sum(not c['token'] for c in data['cards'])
token_count = sum(c['token'] for c in data['cards'])
plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 11, 'figure.facecolor': '#10211d', 'axes.facecolor': '#10211d', 'text.color': '#eee6d4', 'axes.labelcolor': '#c6d7cc', 'xtick.color': '#bfd0c5', 'ytick.color': '#e9e2d1', 'axes.edgecolor': '#476353', 'savefig.facecolor': '#10211d'})

def finish(fig, name):
    fig.savefig(OUT / f'{name}.png', dpi=170, bbox_inches='tight')
    fig.savefig(OUT / f'{name}.svg', bbox_inches='tight')
    svg = OUT / f'{name}.svg'
    svg.write_text('\n'.join(line.rstrip() for line in svg.read_text(encoding='utf-8').splitlines()) + '\n', encoding='utf-8')
    plt.close(fig)

keys = sorted(data['labels'], key=lambda k: data['counts']['all'][k], reverse=True)
fig, ax = plt.subplots(figsize=(12, 9))
y = np.arange(len(keys))
a = np.array([data['counts']['recruits'][k] for k in keys])
b = np.array([data['counts']['tokens'][k] for k in keys])
ax.barh(y, a, color='#79b9a0', label=f'{recruit_count} recrutáveis', height=.65)
ax.barh(y, b, left=a, color='#d5b66d', label=f'{token_count} cartas geradas', height=.65)
for row, count in enumerate(a+b): ax.text(count+.25, row, str(count), va='center', fontweight='bold')
ax.set_yticks(y, [data['labels'][k] for k in keys]); ax.invert_yaxis()
ax.set_xlim(0, max(a+b)+3); ax.xaxis.set_major_locator(MaxNLocator(integer=True)); ax.set_xlabel('Cartas com a habilidade')
ax.set_title('Habilidades na coleção completa', loc='left', fontsize=23, pad=28)
ax.spines[['top','right','left']].set_visible(False); ax.grid(axis='x', alpha=.12); ax.set_axisbelow(True)
ax.legend(frameon=False, loc='lower right', labelcolor='#eee6d4')
fig.text(.02, .01, f'{len(data["cards"])} cartas · Contagem não exclusiva: uma carta pode aparecer em várias barras.\nHabilidades próprias; bônus de família e habilidades concedidas não entram na contagem.', color='#b7cbbd', fontsize=10)
fig.subplots_adjust(left=.33, bottom=.12, top=.9); finish(fig, 'histograma-habilidades')

fig, ax = plt.subplots(figsize=(12, 6))
cards = [c for c in data['cards'] if not c['token']]
for tier in range(1,7):
    group = [c for c in cards if c['tier']==tier]
    for i,c in enumerate(sorted(group,key=lambda c:(c['body'],c['id']))):
        jitter=(i/(len(group)-1)-.5)*.4
        ax.scatter(tier+jitter,c['body'],s=60,c='#d5b66d' if c['support'] else '#79b9a0',edgecolors='#10211d',alpha=.9)
    med = next(t['median'] for t in data['tiers'] if t['tier']==tier)
    ax.plot([tier-.3,tier+.3],[med,med],color='#eee6d4',linewidth=2)
ax.scatter([],[],color='#d5b66d',label='Suportes e multiplicadores selecionados');ax.scatter([],[],color='#79b9a0',label='Demais recrutáveis');ax.plot([],[],color='#eee6d4',label='Mediana do nível')
ax.set_xticks(range(1,7));ax.set_xlabel('Nível da taverna');ax.set_ylabel('Ataque + vida básicos');ax.yaxis.set_major_locator(MaxNLocator(integer=True));ax.set_title('Corpo menor para suportes de grande impacto',loc='left',fontsize=21,pad=22)
ax.legend(frameon=False,labelcolor='#eee6d4',loc='upper left',fontsize=10);ax.grid(axis='y',alpha=.12);ax.set_axisbelow(True);ax.spines[['top','right']].set_visible(False)
fig.text(.07,.01,f'{recruit_count} recrutáveis · A posição horizontal dentro de cada nível apenas separa os pontos.\nO orçamento considera a função da carta; não é uma fórmula universal de poder.',color='#b7cbbd',fontsize=10);fig.subplots_adjust(bottom=.2);finish(fig,'atributos-por-tier')

if REVISION:
    types=data['endTypes']; y=np.arange(len(types));fig,ax=plt.subplots(figsize=(12,4.6))
    ax.barh(y-.17,[r['before'] for r in types],height=.3,color='#6f8a7d',label=f'Antes · {sum(r["before"] for r in types)} cartas' )
    ax.barh(y+.17,[r['count'] for r in types],height=.3,color='#d5b66d',label=f'Agora · {sum(r["count"] for r in types)} cartas' )
    for i,r in enumerate(types):
        ax.text(r['before']+.12,i-.17,str(r['before']),va='center',fontsize=10)
        ax.text(r['count']+.12,i+.17,str(r['count']),va='center',fontsize=10)
    ax.set_yticks(y,[r['label'] for r in types]);ax.invert_yaxis();ax.set_xlim(0,9)
    ax.set_title('Fim do turno: mais recursos e escolhas',loc='left',fontsize=22,pad=22)
    ax.legend(frameon=False,loc='lower right',labelcolor='#eee6d4');ax.set_xlabel('Cartas com o efeito');ax.xaxis.set_major_locator(MaxNLocator(integer=True));ax.grid(axis='x',alpha=.12);ax.set_axisbelow(True);ax.spines[['top','right','left']].set_visible(False)
    fig.subplots_adjust(left=.31,bottom=.18,top=.83);finish(fig,'fim-do-turno')
    if data['games']:
        rows=sorted(data['games']['strategies'],key=lambda r:r['placement']['mean']);fig,ax=plt.subplots(figsize=(12,8));y=np.arange(len(rows))
        means=np.array([r['placement']['mean'] for r in rows]);err=np.array([[r['placement']['mean']-r['placement']['ci95'][0] for r in rows],[r['placement']['ci95'][1]-r['placement']['mean'] for r in rows]])
        ax.axvline(4.5,color='#d5b66d',alpha=.6,linestyle='--');ax.errorbar(means,y,xerr=err,fmt='o',markersize=7,color='#8cc8aa',ecolor='#c9d8cb',capsize=3)
        for i,r in enumerate(rows):ax.text(r['placement']['ci95'][1]+.07,i,f"{r['placement']['mean']:.2f}".replace('.',','),va='center',fontsize=10)
        ax.set_yticks(y,[r['name'] for r in rows]);ax.invert_yaxis();ax.set_xlim(min(r['placement']['ci95'][0] for r in rows)-.3,max(r['placement']['ci95'][1] for r in rows)+.55)
        ax.set_xlabel('Colocação média entre oito participantes · menor é melhor');ax.set_title('Partidas focais · busca adaptativa',loc='left',fontsize=22,pad=26);ax.grid(axis='x',alpha=.12);ax.spines[['top','right','left']].set_visible(False)
        fig.text(.02,.01,f"{data['games']['games']:,} partidas · sementes distintas · uma política · IC95\nOfertas reais, economia, descobertas e ecos. Resultados dos bots; não são taxas de jogadores humanos.".replace(',','.'),color='#b7cbbd',fontsize=10)
        fig.subplots_adjust(left=.3,bottom=.15,top=.89);finish(fig,'estrategias-validacao')
    print('Saved current histogram, attributes, end-turn effects and available match results.')
    raise SystemExit(0)

rows=data['combat']['strategies'];fig, ax=plt.subplots(figsize=(12,8));y=np.arange(len(rows));means=np.array([s['mean']*100 for s in rows]);err=np.array([[s['mean']*100-s['ci95'][0]*100 for s in rows],[s['ci95'][1]*100-s['mean']*100 for s in rows]])
ax.axvline(50,color='#d5b66d',alpha=.8,linestyle='--');ax.errorbar(means,y,xerr=err,fmt='o',markersize=7,color='#8cc8aa',ecolor='#c9d8cb',capsize=3)
for i,n in enumerate(means):ax.text(n+2.3,i,f'{n:.1f}%',va='center',fontsize=10)
ax.set_yticks(y,[s['name'] for s in rows]);ax.invert_yaxis();ax.set_xlim(25,75);ax.set_xlabel('Pontuação: vitória + metade dos empates (%)');ax.set_title('14 estratégias · validação independente',loc='left',fontsize=22,pad=26);ax.grid(axis='x',alpha=.12);ax.spines[['top','right','left']].set_visible(False)
fig.text(.02,.01,f"{data['combat']['games']:,} combates · IC95 por bloco de semente · composições já montadas\nMédia de 1, 3 e 6 rodadas; ofertas de apoio garantidas. Não representa taxa de vitória em partidas humanas.".replace(',','.'),color='#b7cbbd',fontsize=10);fig.subplots_adjust(left=.3,bottom=.15,top=.89);finish(fig,'estrategias-validacao')
print('Saved 3 PNG figures and 3 SVG figures.')
