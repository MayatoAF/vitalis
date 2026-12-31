import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../state/AppContext';
import { useToast } from '../state/ToastContext';
import { FOOD_CATEGORIES } from '../db/foods';
import { MEAL_TYPES, type Food, type GlucoseContext, type LogEntry, type LogWhen, type MealItem, type MealType } from '../db/types';
import { GLUCOSE_CONTEXTS } from '../db/types';
import { EXERCISE_ACTIVITIES, calcBMI, bmiCategory, clamp, exerciseKcal, formatDecimal, glucoseStatus, idealWeightRange } from '../domain/health';
import { addDays, makeId, timeInputValue, todayISO, whenFromInputs } from '../domain/dates';
import { matchesQuery, searchRank } from '../domain/text';
import { fetchFoodByBarcode } from '../domain/openfoodfacts';
import { recipeNutrition, recipeToFood } from '../domain/recipes';
import { frequentFoods, recentFoods } from '../domain/selectors';
import { Button, Field, NumberInput, Segmented, Sheet } from './ui';
import { Icon, type IconName } from './Icon';

/* ------------------------------- refeição ------------------------------- */

interface CartLine {
  key: string;
  food: Food;
  grams: number;
}

const scale = (food: Food, grams: number): MealItem => {
  const factor = grams / 100;
  const round1 = (value: number) => Math.round(value * 10) / 10;
  return {
    foodId: food.id,
    name: food.name,
    grams,
    kcal: Math.round(food.per100.kcal * factor),
    carbs: round1(food.per100.carbs * factor),
    protein: round1(food.per100.protein * factor),
    fat: round1(food.per100.fat * factor),
    fiber: round1(food.per100.fiber * factor),
    sugar: food.per100.sugar != null ? round1(food.per100.sugar * factor) : undefined,
    sodium: food.per100.sodium != null ? Math.round(food.per100.sodium * factor) : undefined,
  };
};

function WhenFields({ date, time, setDate, setTime, idPrefix }: {
  date: string; time: string; setDate: (v: string) => void; setTime: (v: string) => void; idPrefix: string;
}) {
  return (
    <div className="field-row">
      <Field label="Data" htmlFor={`${idPrefix}-date`}>
        <input id={`${idPrefix}-date`} className="input" type="date" max={todayISO()} value={date} onChange={(event) => setDate(event.target.value)} />
      </Field>
      <Field label="Hora" htmlFor={`${idPrefix}-time`}>
        <input id={`${idPrefix}-time`} className="input" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
      </Field>
    </div>
  );
}

const nowTime = () => timeInputValue(new Date().toISOString());

/* --------------------- código de barras e receita --------------------- */

function BarcodePanel({ onFound, onBack }: { onFound: (food: Food) => void; onBack: () => void }) {
  const { foods, actions } = useApp();
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopScan = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setScanning(false);
  };

  useEffect(() => () => stopScan(), []);

  const lookup = async (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 8) {
      toast('Digite o código de barras completo', 'warning');
      return;
    }
    const existing = foods.find((food) => food.barcode === digits);
    if (existing) {
      toast('Produto já está na sua base', 'success');
      onFound(existing);
      return;
    }
    setLoading(true);
    try {
      const found = await fetchFoodByBarcode(digits);
      if (!found) {
        toast('Produto não encontrado na Open Food Facts. Crie o alimento manualmente.', 'warning');
        return;
      }
      const food: Food = { ...found, id: `custom-${makeId()}` };
      await actions.addCustomFood(food);
      toast('Produto salvo na sua base (funciona offline agora)', 'success');
      onFound(food);
    } catch {
      toast('Sem internet para consultar a Open Food Facts agora', 'error');
    } finally {
      setLoading(false);
    }
  };

  const startScan = async () => {
    const Detector = (window as unknown as { BarcodeDetector?: new (options?: object) => { detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      toast('Este navegador não lê código de barras pela câmera. Digite o número.', 'warning');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setScanning(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
      const detector = new Detector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
      const tick = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes.length) {
            stopScan();
            setCode(codes[0].rawValue);
            void lookup(codes[0].rawValue);
            return;
          }
        } catch {
          /* quadro sem código */
        }
        if (streamRef.current) setTimeout(() => void tick(), 350);
      };
      setTimeout(() => void tick(), 500);
    } catch {
      toast('Não foi possível abrir a câmera', 'error');
      stopScan();
    }
  };

  return (
    <div className="stack">
      <p className="small muted" style={{ margin: 0 }}>
        Aponte a câmera para o pacote ou digite o número. A consulta usa a Open Food Facts (base
        colaborativa) e precisa de internet só neste momento; o produto salvo fica offline.
        Confira os valores do rótulo antes de registrar.
      </p>
      {scanning ? (
        <>
          <video ref={videoRef} playsInline muted style={{ width: '100%', borderRadius: 14, background: '#000' }} />
          <Button variant="soft" onClick={stopScan} block>
            Parar câmera
          </Button>
        </>
      ) : (
        <Button variant="primary" icon="camera" onClick={() => void startScan()} block>
          Ler com a câmera
        </Button>
      )}
      <div className="field-row">
        <Field label="Código de barras" htmlFor="barcode-code">
          <input
            id="barcode-code"
            className="input"
            inputMode="numeric"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Ex.: 7891000100103"
          />
        </Field>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <Button variant="soft" icon="search" disabled={loading} onClick={() => void lookup(code)} block>
            {loading ? 'Buscando…' : 'Buscar produto'}
          </Button>
        </div>
      </div>
      <Button variant="ghost" onClick={onBack} block>
        Voltar para a busca
      </Button>
    </div>
  );
}

function RecipePanel({ onSaved, onBack }: { onSaved: (food: Food) => void; onBack: () => void }) {
  const { foods, actions } = useApp();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [servings, setServings] = useState(8);
  const [query, setQuery] = useState('');
  const [lines, setLines] = useState<CartLine[]>([]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return foods
      .filter((food) => matchesQuery(food.name, query))
      .sort((a, b) => searchRank(a.name, query) - searchRank(b.name, query))
      .slice(0, 8);
  }, [foods, query]);

  const items = lines.map((line) => scale(line.food, line.grams));
  const nutrition = recipeNutrition(items, servings);

  const save = async () => {
    if (!name.trim() || !lines.length) {
      toast('Dê um nome e adicione ingredientes', 'warning');
      return;
    }
    const draft = recipeToFood(name.trim(), items, servings);
    const food: Food = { ...draft, id: `custom-${makeId()}` };
    await actions.addCustomFood(food);
    toast('Receita salva na sua base', 'success');
    onSaved(food);
  };

  return (
    <div className="stack">
      <p className="small muted" style={{ margin: 0 }}>
        Monte a receita com os ingredientes e o rendimento. Ela vira um alimento da sua base,
        com os macros calculados por porção.
      </p>
      <div className="field-row">
        <Field label="Nome da receita" htmlFor="recipe-name">
          <input id="recipe-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Bolo de cenoura" />
        </Field>
        <Field label="Rende (porções)" htmlFor="recipe-servings">
          <NumberInput id="recipe-servings" value={servings} onChange={setServings} />
        </Field>
      </div>
      <div className="search-box">
        <Icon name="search" />
        <input className="input" type="search" placeholder="Buscar ingrediente" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Buscar ingrediente" />
      </div>
      {results.length ? (
        <div className="food-list">
          {results.map((food) => (
            <button
              type="button"
              key={food.id}
              className="food-row"
              onClick={() => {
                setLines((prev) => [...prev, { key: `${food.id}-${Date.now()}`, food, grams: food.portions[0]?.grams ?? 100 }]);
                setQuery('');
              }}
            >
              <span className="food-row__body">
                <span className="food-row__name">{food.name}</span>
                <span className="food-row__meta">{food.per100.kcal} kcal/100 g</span>
              </span>
              <span className="food-row__add" aria-hidden="true"><Icon name="plus" /></span>
            </button>
          ))}
        </div>
      ) : null}
      {lines.length ? (
        <div className="stack" style={{ gap: 8 }}>
          {lines.map((line) => (
            <div className="row" key={line.key} style={{ justifyContent: 'space-between', gap: 8 }}>
              <span className="small" style={{ flex: 1 }}>{line.food.name}</span>
              <span style={{ width: 110 }}>
                <NumberInput
                  id={`recipe-grams-${line.key}`}
                  value={line.grams}
                  onChange={(value) => setLines((prev) => prev.map((item) => (item.key === line.key ? { ...item, grams: value } : item)))}
                />
              </span>
              <span className="tiny muted">g</span>
              <button type="button" className="icon-btn" aria-label={`Remover ${line.food.name}`} onClick={() => setLines((prev) => prev.filter((item) => item.key !== line.key))}>
                <Icon name="x" size={14} />
              </button>
            </div>
          ))}
          <p className="small muted" style={{ margin: 0 }}>
            Total {nutrition.totalGrams} g · por porção ({nutrition.perServing.grams} g):{' '}
            <b>{nutrition.perServing.kcal} kcal</b>, {nutrition.perServing.carbs} g de carboidratos,{' '}
            {nutrition.perServing.protein} g de proteína
          </p>
        </div>
      ) : null}
      <div className="field-row">
        <Button variant="ghost" onClick={onBack} block>Voltar</Button>
        <Button variant="primary" icon="check" disabled={!name.trim() || !lines.length} onClick={() => void save()} block>
          Salvar receita
        </Button>
      </div>
    </div>
  );
}

export function AddMealSheet({
  open,
  onClose,
  initialType = 'almoco',
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  initialType?: MealType;
  onAdd: (mealType: MealType, items: MealItem[], note?: string, when?: LogWhen) => Promise<void>;
}) {
  const { foods, logs, savedMeals, actions } = useApp();
  const { toast } = useToast();
  const [mealType, setMealType] = useState<MealType>(initialType);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todos');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [mode, setMode] = useState<'buscar' | 'novo' | 'barcode' | 'receita'>('buscar');
  const [visibleCount, setVisibleCount] = useState(60);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState(nowTime());
  const [savedName, setSavedName] = useState('');
  const [editingFood, setEditingFood] = useState<Food | null>(null);

  const [custom, setCustom] = useState({ name: '', grams: 100, kcal: '', carbs: '', protein: '', fat: '', fiber: '', sugar: '', sodium: '', save: true });


  const filtered = useMemo(() => {
    const base =
      category === 'Recentes'
        ? recentFoods(logs, foods, 30)
        : category === 'Frequentes'
          ? frequentFoods(logs, foods, 30)
          : foods.filter((food) =>
              category === 'Todos' ? true : category === 'Favoritos' ? Boolean(food.favorite) : food.category === category,
            );
    const matched = base.filter((food) => matchesQuery(food.name, query));
    if (!query.trim()) return matched;
    return [...matched].sort(
      (a, b) =>
        searchRank(a.name, query, (a.favorite ? 8 : 0) + (a.custom ? 5 : 0)) -
        searchRank(b.name, query, (b.favorite ? 8 : 0) + (b.custom ? 5 : 0)),
    );
  }, [foods, logs, query, category]);

  const yesterdayMeal = useMemo(() => {
    const yesterday = addDays(todayISO(), -1);
    return logs.filter((log) => log.kind === 'meal' && log.date === yesterday && log.mealType === mealType);
  }, [logs, mealType]);

  const decimal = (value: number) => value.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

  const totals = useMemo(
    () =>
      cart.reduce(
        (acc, line) => {
          const item = scale(line.food, line.grams);
          return { kcal: acc.kcal + item.kcal, carbs: acc.carbs + item.carbs, protein: acc.protein + item.protein, fat: acc.fat + item.fat };
        },
        { kcal: 0, carbs: 0, protein: 0, fat: 0 },
      ),
    [cart],
  );

  const addFood = (food: Food) => {
    const grams = food.portions[0]?.grams ?? 100;
    setCart((prev) => {
      const existing = prev.find((line) => line.food.id === food.id);
      if (existing) return prev.map((line) => (line.key === existing.key ? { ...line, grams: line.grams + grams } : line));
      return [...prev, { key: `${food.id}-${Date.now()}`, food, grams }];
    });
  };

  const updateGrams = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) => (line.key === key ? { ...line, grams: clamp(line.grams + delta, 5, 2000) } : line))
        .filter((line) => line.grams > 0),
    );
  };

  const submit = async () => {
    if (!cart.length) return;
    setSaving(true);
    try {
      await onAdd(
        mealType,
        cart.map((line) => scale(line.food, line.grams)),
        note.trim() || undefined,
        whenFromInputs(date, time),
      );
      toast('Refeição registrada', 'success');
      onClose();
    } catch {
      toast('Não foi possível salvar a refeição', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addCustomFood = async () => {
    const name = custom.name.trim();
    const grams = clamp(Number(custom.grams) || 100, 1, 2000);
    if (!name) {
      toast('Dê um nome ao alimento', 'warning');
      return;
    }
    const food: Food = {
      id: editingFood?.id ?? `custom-${makeId()}`,
      name,
      category: 'Meus alimentos',
      per100: {
        kcal: Number(custom.kcal) || 0,
        carbs: Number(custom.carbs) || 0,
        protein: Number(custom.protein) || 0,
        fat: Number(custom.fat) || 0,
        fiber: Number(custom.fiber) || 0,
        sugar: custom.sugar === '' ? undefined : Number(custom.sugar) || 0,
        sodium: custom.sodium === '' ? undefined : Number(custom.sodium) || 0,
      },
      portions: [{ label: `1 porção (${grams} g)`, grams }],
      custom: true,
      favorite: editingFood?.favorite,
    };
    if (editingFood) {
      await actions.updateFood(food);
      toast('Alimento atualizado', 'success');
    } else if (custom.save) {
      await actions.addCustomFood(food);
      toast('Alimento salvo na sua base', 'success');
    }
    setCart((prev) => [...prev.filter((line) => line.food.id !== food.id), { key: `${food.id}-${Date.now()}`, food, grams }]);
    setMode('buscar');
    setEditingFood(null);
    setCustom({ name: '', grams: 100, kcal: '', carbs: '', protein: '', fat: '', fiber: '', sugar: '', sodium: '', save: true });
  };

  const startEditFood = (food: Food) => {
    setEditingFood(food);
    setCustom({
      name: food.name,
      grams: food.portions[0]?.grams ?? 100,
      kcal: String(food.per100.kcal),
      carbs: String(food.per100.carbs),
      protein: String(food.per100.protein),
      fat: String(food.per100.fat),
      fiber: String(food.per100.fiber),
      sugar: food.per100.sugar != null ? String(food.per100.sugar) : '',
      sodium: food.per100.sodium != null ? String(food.per100.sodium) : '',
      save: true,
    });
    setMode('novo');
  };

  const loadItemsIntoCart = (items: MealItem[]) => {
    const lines: CartLine[] = [];
    for (const item of items) {
      const food =
        foods.find((candidate) => candidate.id === item.foodId) ??
        foods.find((candidate) => candidate.name === item.name) ??
        ({
          id: item.foodId ?? `custom-${makeId()}`,
          name: item.name,
          category: 'Meus alimentos',
          per100: {
            kcal: item.grams ? (item.kcal / item.grams) * 100 : 0,
            carbs: item.grams ? (item.carbs / item.grams) * 100 : 0,
            protein: item.grams ? (item.protein / item.grams) * 100 : 0,
            fat: item.grams ? (item.fat / item.grams) * 100 : 0,
            fiber: item.grams ? (item.fiber / item.grams) * 100 : 0,
            sugar: item.sugar != null && item.grams ? (item.sugar / item.grams) * 100 : undefined,
            sodium: item.sodium != null && item.grams ? (item.sodium / item.grams) * 100 : undefined,
          },
          portions: [{ label: `1 porção (${item.grams} g)`, grams: item.grams }],
          custom: true,
        } satisfies Food);
      lines.push({ key: `${food.id}-${Date.now()}-${lines.length}`, food, grams: item.grams });
    }
    setCart(lines);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Adicionar refeição"
      subtitle="Busque na base ou crie um alimento"
      icon="utensils"
      wide
      footer={
        <>
          <Button variant="soft" onClick={onClose} block>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => void submit()} disabled={!cart.length || saving} block>
            {saving ? 'Salvando…' : `Adicionar${cart.length ? ` (${cart.length})` : ''}`}
          </Button>
        </>
      }
    >
      <Segmented
        ariaLabel="Tipo de refeição"
        value={mealType}
        onChange={setMealType}
        options={MEAL_TYPES.map((type) => ({ value: type.id, label: type.label.replace('Café da manhã', 'Café').replace('Lanches', 'Lanche') }))}
      />

      {mode === 'barcode' ? (
        <BarcodePanel
          onBack={() => setMode('buscar')}
          onFound={(food) => { addFood(food); setMode('buscar'); }}
        />
      ) : mode === 'receita' ? (
        <RecipePanel
          onBack={() => setMode('buscar')}
          onSaved={(food) => { addFood(food); setMode('buscar'); }}
        />
      ) : mode === 'buscar' ? (
        <>
          {yesterdayMeal.length || savedMeals.length ? (
            <div className="stack" style={{ gap: 8 }}>
              {yesterdayMeal.length ? (
                <Button
                  variant="soft"
                  icon="undo"
                  block
                  onClick={() => loadItemsIntoCart(yesterdayMeal.flatMap((meal) => (meal.kind === 'meal' ? meal.items : [])))}
                >
                  Repetir {MEAL_TYPES.find((type) => type.id === mealType)?.label.toLowerCase()} de ontem
                </Button>
              ) : null}
              {savedMeals.map((meal) => (
                <div className="row" key={meal.id} style={{ gap: 6 }}>
                  <Button variant="soft" icon="book" block onClick={() => { setMealType(meal.mealType); loadItemsIntoCart(meal.items); }}>
                    {meal.name}
                  </Button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Excluir refeição salva ${meal.name}`}
                    onClick={() => void actions.deleteMealTemplate(meal.id)}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <div className="search-box">
            <Icon name="search" />
            <input
              className="input"
              type="search"
              placeholder="Buscar alimento"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setVisibleCount(60); }}
              aria-label="Buscar alimento"
            />
            {query ? (
              <button type="button" className="search-box__clear" onClick={() => setQuery('')} aria-label="Limpar busca">
                <Icon name="x" />
              </button>
            ) : null}
          </div>

          <div className="cat-row">
            {FOOD_CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                className={`cat-pill${category === item ? ' is-active' : ''}`}
                onClick={() => { setCategory(item); setVisibleCount(60); }}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="food-list">
            {filtered.length ? (
              filtered.slice(0, visibleCount).map((food) => (
                <div className="food-row-wrap" key={food.id}>
                  <button type="button" className="food-row" onClick={() => addFood(food)}>
                    <span className={`log-item__icon${food.favorite ? ' log-item__icon--mint' : ''}`} style={{ width: 34, height: 34 }}>
                      <Icon name="bowl" size={16} />
                    </span>
                    <span className="food-row__body">
                      <span className="food-row__name">{food.name}</span>
                      <span className="food-row__meta">
                        {food.per100.kcal} kcal · {decimal(food.per100.carbs)} g carb · {decimal(food.per100.protein)} g prot
                        {food.custom ? ' · meu alimento' : ''}
                      </span>
                    </span>
                    <span className="food-row__add" aria-hidden="true">
                      <Icon name="plus" />
                    </span>
                  </button>
                  {food.custom ? (
                    <span className="food-row__tools">
                      <button type="button" className="icon-btn" aria-label={`Editar ${food.name}`} onClick={() => startEditFood(food)}>
                        <Icon name="edit" size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Excluir ${food.name}`}
                        onClick={() => {
                          if (window.confirm(`Excluir "${food.name}" da sua base?`)) void actions.deleteFood(food.id);
                        }}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </span>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="empty" style={{ padding: '22px 8px' }}>
                Nenhum alimento encontrado. Crie um novo abaixo.
              </p>
            )}
          </div>

          {filtered.length > visibleCount ? (
            <Button variant="soft" onClick={() => setVisibleCount((count) => count + 60)} block>
              Mostrar mais ({filtered.length - visibleCount} restantes)
            </Button>
          ) : null}
          <div className="field-row">
            <Button variant="soft" icon="plus" onClick={() => setMode('novo')} block>
              Criar alimento
            </Button>
            <Button variant="soft" icon="barcode" onClick={() => setMode('barcode')} block>
              Código de barras
            </Button>
            <Button variant="soft" icon="book" onClick={() => setMode('receita')} block>
              Nova receita
            </Button>
          </div>
        </>
      ) : (
        <div className="stack">
          <Field label="Nome do alimento" htmlFor="custom-name">
            <input
              id="custom-name"
              className="input"
              value={custom.name}
              onChange={(event) => setCustom({ ...custom, name: event.target.value })}
              placeholder="Ex.: Bolo de cenoura da vó"
            />
          </Field>
          <div className="field-row">
            <Field label="Porção (g)" htmlFor="custom-grams">
<NumberInput id="custom-grams" value={custom.grams} onChange={(value) => setCustom({ ...custom, grams: value })} />
            </Field>
            <Field label="Calorias (kcal)" htmlFor="custom-kcal">
              <input
                id="custom-kcal"
                className="input"
                type="number"
                inputMode="numeric"
                value={custom.kcal}
                onChange={(event) => setCustom({ ...custom, kcal: event.target.value })}
              />
            </Field>
          </div>
          <p className="field__hint">Informe os valores por 100 g do alimento.</p>
          <div className="field-row">
            <Field label="Carboidratos (g)" htmlFor="custom-carbs">
              <input
                id="custom-carbs"
                className="input"
                type="number"
                inputMode="decimal"
                value={custom.carbs}
                onChange={(event) => setCustom({ ...custom, carbs: event.target.value })}
              />
            </Field>
            <Field label="Proteínas (g)" htmlFor="custom-protein">
              <input
                id="custom-protein"
                className="input"
                type="number"
                inputMode="decimal"
                value={custom.protein}
                onChange={(event) => setCustom({ ...custom, protein: event.target.value })}
              />
            </Field>
          </div>
          <div className="field-row">
            <Field label="Gorduras (g)" htmlFor="custom-fat">
              <input
                id="custom-fat"
                className="input"
                type="number"
                inputMode="decimal"
                value={custom.fat}
                onChange={(event) => setCustom({ ...custom, fat: event.target.value })}
              />
            </Field>
            <Field label="Fibras (g)" htmlFor="custom-fiber">
              <input
                id="custom-fiber"
                className="input"
                type="number"
                inputMode="decimal"
                value={custom.fiber}
                onChange={(event) => setCustom({ ...custom, fiber: event.target.value })}
              />
            </Field>
          </div>
          <div className="field-row">
            <Field label="Açúcares (g, opcional)" htmlFor="custom-sugar">
              <input
                id="custom-sugar"
                className="input"
                type="number"
                inputMode="decimal"
                value={custom.sugar}
                onChange={(event) => setCustom({ ...custom, sugar: event.target.value })}
              />
            </Field>
            <Field label="Sódio (mg, opcional)" htmlFor="custom-sodium">
              <input
                id="custom-sodium"
                className="input"
                type="number"
                inputMode="numeric"
                value={custom.sodium}
                onChange={(event) => setCustom({ ...custom, sodium: event.target.value })}
              />
            </Field>
          </div>
          <label className="row" style={{ fontSize: '.82rem', color: 'var(--text-soft)' }}>
            <input
              type="checkbox"
              checked={custom.save}
              onChange={(event) => setCustom({ ...custom, save: event.target.checked })}
              style={{ width: 18, height: 18, accentColor: 'var(--mint)' }}
            />
            Salvar este alimento na minha base
          </label>
          <div className="row">
            <Button variant="ghost" onClick={() => setMode('buscar')} block>
              Voltar
            </Button>
            <Button variant="primary" icon="plus" onClick={() => void addCustomFood()} block>
              {editingFood ? 'Salvar e adicionar' : 'Adicionar à refeição'}
            </Button>
          </div>
        </div>
      )}

      {cart.length ? (
        <div className="stack">
          <div className="between">
            <h3 style={{ fontSize: '.82rem' }}>Nesta refeição</h3>
            <button type="button" className="card-link" onClick={() => setCart([])}>
              Limpar
            </button>
          </div>
          <div className="cart-list">
            {cart.map((line) => (
              <div className="cart-item" key={line.key}>
                <div className="cart-item__body">
                  <div className="cart-item__name">{line.food.name}</div>
                  <div className="cart-item__meta">{scale(line.food, line.grams).kcal} kcal</div>
                </div>
                <div className="cart-item__qty">
                  <button type="button" onClick={() => updateGrams(line.key, -10)} aria-label="Diminuir 10 gramas">
                    <Icon name="minus" size={13} />
                  </button>
                  <span>{line.grams} g</span>
                  <button type="button" onClick={() => updateGrams(line.key, 10)} aria-label="Aumentar 10 gramas">
                    <Icon name="plus" size={13} />
                  </button>
                </div>
                <button type="button" className="cart-item__remove" onClick={() => setCart((prev) => prev.filter((item) => item.key !== line.key))} aria-label="Remover item">
                  <Icon name="x" />
                </button>
              </div>
            ))}
          </div>
          <div className="totals-row">
            <span>Total da refeição</span>
            <b>{totals.kcal} kcal</b>
          </div>
          <div className="row tiny muted" style={{ gap: 14, flexWrap: 'wrap' }}>
            <span>Carboidratos {Math.round(totals.carbs)} g</span>
            <span>Proteínas {Math.round(totals.protein)} g</span>
            <span>Gorduras {Math.round(totals.fat)} g</span>
          </div>
          <Field label="Observação (opcional)" htmlFor="meal-note">
            <input id="meal-note" className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ex.: almoço fora de casa" />
          </Field>
          <WhenFields date={date} time={time} setDate={setDate} setTime={setTime} idPrefix="meal" />
          <div className="field-row">
            <Field label="Salvar como refeição frequente" htmlFor="meal-saved-name">
              <input
                id="meal-saved-name"
                className="input"
                value={savedName}
                onChange={(event) => setSavedName(event.target.value)}
                placeholder="Ex.: Meu almoço de sempre"
              />
            </Field>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Button
                variant="soft"
                icon="book"
                block
                disabled={!savedName.trim()}
                onClick={() => {
                  void actions.saveMealTemplate(savedName, mealType, cart.map((line) => scale(line.food, line.grams)));
                  toast('Refeição salva para reusar', 'success');
                  setSavedName('');
                }}
              >
                Salvar refeição
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}

/* ------------------------------- glicemia ------------------------------- */

export function AddGlucoseSheet({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (mgdl: number, context: GlucoseContext, note?: string, when?: LogWhen) => Promise<void>;
}) {
  const { profile } = useApp();
  const { toast } = useToast();
  const [value, setValue] = useState('110');
  const [context, setContext] = useState<GlucoseContext>('jejum');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState(nowTime());


  const numeric = Number(value);
  const status = numeric > 0 ? glucoseStatus(numeric, profile?.glucoseLow ?? 70, profile?.glucoseHigh ?? 180) : null;

  const submit = async () => {
    if (!numeric || numeric < 20 || numeric > 600) {
      toast('Informe uma glicemia entre 20 e 600 mg/dL', 'warning');
      return;
    }
    setSaving(true);
    try {
      await onAdd(numeric, context, note.trim() || undefined, whenFromInputs(date, time));
      toast('Glicemia registrada', 'success');
      onClose();
    } catch {
      toast('Não foi possível salvar', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Registrar glicemia"
      subtitle="Capilar ou sensor, em mg/dL"
      icon="activity"
      footer={
        <>
          <Button variant="soft" onClick={onClose} block>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => void submit()} disabled={saving} block>
            {saving ? 'Salvando…' : 'Salvar leitura'}
          </Button>
        </>
      }
    >
      <div className="stack" style={{ alignItems: 'center' }}>
        <div className="stepper" style={{ width: '100%', maxWidth: 300 }}>
          <button type="button" onClick={() => setValue(String(clamp(Number(value) - 5, 20, 600)))} aria-label="Diminuir 5">
            <Icon name="minus" />
          </button>
          <input
            className="input"
            style={{ border: 0, background: 'none', fontSize: '1.8rem', fontWeight: 700 }}
            type="number"
            inputMode="numeric"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-label="Glicemia em mg/dL"
          />
          <button type="button" onClick={() => setValue(String(clamp(Number(value) + 5, 20, 600)))} aria-label="Aumentar 5">
            <Icon name="plus" />
          </button>
        </div>
        {status ? (
          <span className={`chip chip--${status.tone === 'range' ? 'mint' : status.tone === 'high' ? 'amber' : 'rose'}`}>
            <span className="kpi__dot" style={{ background: status.color, color: status.color }} />
            {status.label}
          </span>
        ) : null}
      </div>

      <Field label="Momento da leitura">
        <div className="cat-row">
          {GLUCOSE_CONTEXTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`cat-pill${context === item.id ? ' is-active' : ''}`}
              onClick={() => setContext(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Observação (opcional)" htmlFor="glucose-note">
        <input id="glucose-note" className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ex.: após caminhada" />
      </Field>
      <WhenFields date={date} time={time} setDate={setDate} setTime={setTime} idPrefix="glucose" />

      <p className="disclaimer">
        <b>Importante:</b> registros ajudam a entender padrões, mas decisões de tratamento devem seguir a orientação da sua equipe de saúde.
      </p>
    </Sheet>
  );
}

/* --------------------------------- peso -------------------------------- */

export function AddWeightSheet({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (kg: number, when?: LogWhen) => Promise<void> }) {
  const { profile, logs } = useApp();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState(nowTime());

  const lastWeight = useMemo(() => {
    const weights = logs.filter((log) => log.kind === 'weight').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return weights[0]?.kind === 'weight' ? weights[0].kg : profile?.weightKg ?? 70;
  }, [logs, profile?.weightKg]);
  const [value, setValue] = useState(() => String(lastWeight));

  const numeric = Number(value);
  const bmi = profile ? calcBMI(numeric, profile.heightCm) : 0;
  const ideal = profile ? idealWeightRange(profile.heightCm) : ([0, 0] as [number, number]);

  const submit = async () => {
    if (!numeric || numeric < 25 || numeric > 350) {
      toast('Informe um peso válido (kg)', 'warning');
      return;
    }
    setSaving(true);
    try {
      await onAdd(numeric, whenFromInputs(date, time));
      toast('Peso registrado', 'success');
      onClose();
    } catch {
      toast('Não foi possível salvar', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Registrar peso"
      subtitle="Uma vez por dia já ajuda a ver a tendência"
      icon="scale"
      footer={
        <>
          <Button variant="soft" onClick={onClose} block>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => void submit()} disabled={saving} block>
            {saving ? 'Salvando…' : 'Salvar peso'}
          </Button>
        </>
      }
    >
      <Field label="Peso atual (kg)" htmlFor="weight-input">
        <div className="input-suffix">
          <input
            id="weight-input"
            className="input input--lg"
            type="number"
            inputMode="decimal"
            step="0.1"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            style={{ textAlign: 'left' }}
          />
          <span>kg</span>
        </div>
      </Field>
      {bmi > 0 ? (
        <div className="goal-preview">
          <div>
            <div className="stat__label">IMC estimado</div>
            <div className="stat__value">{formatDecimal(bmi)}</div>
          </div>
          <div className="goal-preview__text">
            <b style={{ fontSize: '0.9rem' }}>{bmiCategory(bmi).label}</b>
            <p className="tiny muted">Faixa ideal pelo IMC: {formatDecimal(ideal[0])}–{formatDecimal(ideal[1])} kg</p>
          </div>
        </div>
      ) : null}
      <WhenFields date={date} time={time} setDate={setDate} setTime={setTime} idPrefix="weight" />
      <p className="field__hint">Pese-se no mesmo horário e condição para uma leitura mais consistente.</p>
    </Sheet>
  );
}

export type { IconName };

/* ------------------------------- exercício ------------------------------ */

export function AddExerciseSheet({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (activity: string, minutes: number, kcal: number, when?: LogWhen) => Promise<void>;
}) {
  const { profile } = useApp();
  const { toast } = useToast();
  const [activity, setActivity] = useState(EXERCISE_ACTIVITIES[0].id);
  const [minutes, setMinutes] = useState('30');
  const [kcalOverride, setKcalOverride] = useState('');
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState(nowTime());
  const [saving, setSaving] = useState(false);


  const estimated = exerciseKcal(activity, profile?.weightKg ?? 70, Number(minutes) || 0);
  const kcal = kcalOverride === '' ? estimated : Number(kcalOverride) || 0;
  const label = EXERCISE_ACTIVITIES.find((item) => item.id === activity)?.label ?? activity;

  const submit = async () => {
    const mins = Number(minutes);
    if (!mins || mins < 1 || mins > 1440) {
      toast('Informe a duração em minutos', 'warning');
      return;
    }
    setSaving(true);
    try {
      await onAdd(label, mins, kcal, whenFromInputs(date, time));
      toast('Exercício registrado', 'success');
      onClose();
    } catch {
      toast('Não foi possível salvar', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Registrar exercício"
      subtitle="O gasto entra no balanço calórico do dia"
      icon="dumbbell"
      footer={
        <>
          <Button variant="soft" onClick={onClose} block>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => void submit()} disabled={saving} block>
            {saving ? 'Salvando…' : 'Salvar exercício'}
          </Button>
        </>
      }
    >
      <Field label="Atividade" htmlFor="exercise-activity">
        <select id="exercise-activity" className="select" value={activity} onChange={(event) => setActivity(event.target.value)}>
          {EXERCISE_ACTIVITIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </Field>
      <div className="field-row">
        <Field label="Duração (min)" htmlFor="exercise-minutes">
          <input
            id="exercise-minutes"
            className="input"
            type="number"
            inputMode="numeric"
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
          />
        </Field>
        <Field label="Gasto (kcal)" htmlFor="exercise-kcal" hint={`estimado: ${estimated} kcal`}>
          <input
            id="exercise-kcal"
            className="input"
            type="number"
            inputMode="numeric"
            value={kcalOverride}
            placeholder={String(estimated)}
            onChange={(event) => setKcalOverride(event.target.value)}
          />
        </Field>
      </div>
      <WhenFields date={date} time={time} setDate={setDate} setTime={setTime} idPrefix="exercise" />
      <p className="field__hint">Estimativa por MET × peso × tempo. Ajuste o gasto se seu relógio/app mediu outro valor.</p>
    </Sheet>
  );
}

/* ---------------------------- editar registro --------------------------- */

export function EditLogSheet({ log, onClose }: { log: LogEntry | null; onClose: () => void }) {
  const { actions } = useApp();
  const { toast } = useToast();
  const [draft, setDraft] = useState<LogEntry | null>(() => (log ? (JSON.parse(JSON.stringify(log)) as LogEntry) : null));
  const [date, setDate] = useState(() => log?.date ?? todayISO());
  const [time, setTime] = useState(() => (log ? timeInputValue(log.createdAt) : nowTime()));
  const [saving, setSaving] = useState(false);

  if (!log || !draft) return null;

  const set = (patch: Partial<LogEntry>) => setDraft((prev) => (prev ? ({ ...prev, ...patch } as LogEntry) : prev));

  const submit = async () => {
    const when = whenFromInputs(date, time);
    setSaving(true);
    try {
      await actions.updateLog({ ...draft, date: when.date, createdAt: when.createdAt });
      toast('Registro atualizado', 'success');
      onClose();
    } catch {
      toast('Não foi possível salvar', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={Boolean(log)}
      onClose={onClose}
      title="Editar registro"
      subtitle="Corrija valor, data ou hora"
      icon="edit"
      footer={
        <>
          <Button variant="soft" onClick={onClose} block>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => void submit()} disabled={saving} block>
            {saving ? 'Salvando…' : 'Salvar alterações'}
          </Button>
        </>
      }
    >
      {draft.kind === 'meal' ? (
        <>
          <Field label="Tipo de refeição">
            <Segmented
              ariaLabel="Tipo de refeição"
              value={draft.mealType}
              onChange={(value) => set({ mealType: value } as Partial<LogEntry>)}
              options={MEAL_TYPES.map((type) => ({ value: type.id, label: type.label.replace('Café da manhã', 'Café').replace('Lanches', 'Lanche') }))}
            />
          </Field>
          <div className="stack" style={{ gap: 8 }}>
            {draft.items.map((item, index) => (
              <div className="row" key={`${item.name}-${index}`} style={{ gap: 8 }}>
                <span className="small" style={{ flex: 1, minWidth: 0 }}>
                  {item.name}
                  <span className="tiny muted"> · {item.kcal} kcal</span>
                </span>
                <input
                  className="input"
                  style={{ width: 92 }}
                  type="number"
                  inputMode="numeric"
                  aria-label={`Gramas de ${item.name}`}
                  value={item.grams}
                  onChange={(event) => {
                    const grams = Math.max(1, Number(event.target.value) || 1);
                    const factor = item.grams ? grams / item.grams : 1;
                    const items = draft.items.map((candidate, i) =>
                      i === index
                        ? {
                            ...candidate,
                            grams,
                            kcal: Math.round(candidate.kcal * factor),
                            carbs: Math.round(candidate.carbs * factor * 10) / 10,
                            protein: Math.round(candidate.protein * factor * 10) / 10,
                            fat: Math.round(candidate.fat * factor * 10) / 10,
                            fiber: Math.round(candidate.fiber * factor * 10) / 10,
                            sugar: candidate.sugar != null ? Math.round(candidate.sugar * factor * 10) / 10 : undefined,
                            sodium: candidate.sodium != null ? Math.round(candidate.sodium * factor) : undefined,
                          }
                        : candidate,
                    );
                    set({ items } as Partial<LogEntry>);
                  }}
                />
                <span className="tiny muted">g</span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Remover ${item.name}`}
                  disabled={draft.items.length <= 1}
                  onClick={() => set({ items: draft.items.filter((_, i) => i !== index) } as Partial<LogEntry>)}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {draft.kind === 'water' ? (
        <Field label="Volume (ml)" htmlFor="edit-water">
          <NumberInput id="edit-water" value={draft.ml} onChange={(value) => set({ ml: value } as Partial<LogEntry>)} />
        </Field>
      ) : null}

      {draft.kind === 'glucose' ? (
        <>
          <Field label="Glicemia (mg/dL)" htmlFor="edit-glucose">
            <NumberInput id="edit-glucose" value={draft.mgdl} onChange={(value) => set({ mgdl: value } as Partial<LogEntry>)} />
          </Field>
          <Field label="Momento da leitura">
            <div className="cat-row">
              {GLUCOSE_CONTEXTS.map((item) => (
                <button key={item.id} type="button" className={`cat-pill${draft.context === item.id ? ' is-active' : ''}`}
                  onClick={() => set({ context: item.id } as Partial<LogEntry>)}>
                  {item.label}
                </button>
              ))}
            </div>
          </Field>
        </>
      ) : null}

      {draft.kind === 'weight' ? (
        <Field label="Peso (kg)" htmlFor="edit-weight">
          <NumberInput id="edit-weight" decimal value={draft.kg} onChange={(value) => set({ kg: value } as Partial<LogEntry>)} />
        </Field>
      ) : null}

      {draft.kind === 'insulin' ? (
        <div className="field-row">
          <Field label="Dose (U)" htmlFor="edit-insulin">
            <NumberInput id="edit-insulin" decimal value={draft.units} onChange={(value) => set({ units: value } as Partial<LogEntry>)} />
          </Field>
          <Field label="Tipo" htmlFor="edit-insulin-type">
            <select id="edit-insulin-type" className="select" value={draft.insulinType}
              onChange={(event) => set({ insulinType: event.target.value } as Partial<LogEntry>)}>
              <option value="rapida">Rápida</option>
              <option value="basal">Basal</option>
            </select>
          </Field>
        </div>
      ) : null}

      {draft.kind === 'exercise' ? (
        <>
          <Field label="Atividade" htmlFor="edit-exercise-name">
            <input id="edit-exercise-name" className="input" value={draft.activity}
              onChange={(event) => set({ activity: event.target.value } as Partial<LogEntry>)} />
          </Field>
          <div className="field-row">
            <Field label="Duração (min)" htmlFor="edit-exercise-min">
              <NumberInput id="edit-exercise-min" value={draft.minutes} onChange={(value) => set({ minutes: value } as Partial<LogEntry>)} />
            </Field>
            <Field label="Gasto (kcal)" htmlFor="edit-exercise-kcal">
              <NumberInput id="edit-exercise-kcal" value={draft.kcal} onChange={(value) => set({ kcal: value } as Partial<LogEntry>)} />
            </Field>
          </div>
        </>
      ) : null}

      {draft.kind === 'hypo' ? (
        <div className="field-row">
          <Field label="Glicemia do episódio (mg/dL)" htmlFor="edit-hypo">
            <NumberInput id="edit-hypo" value={draft.mgdl} onChange={(value) => set({ mgdl: value } as Partial<LogEntry>)} />
          </Field>
          <Field label="Carboidrato rápido (g)" htmlFor="edit-hypo-grams">
            <NumberInput id="edit-hypo-grams" value={draft.treatmentGrams} onChange={(value) => set({ treatmentGrams: value } as Partial<LogEntry>)} />
          </Field>
        </div>
      ) : null}

      <Field label="Observação (opcional)" htmlFor="edit-note">
        <input id="edit-note" className="input" value={draft.note ?? ''} placeholder="Sem observação"
          onChange={(event) => set({ note: event.target.value || undefined } as Partial<LogEntry>)} />
      </Field>
      <WhenFields date={date} time={time} setDate={setDate} setTime={setTime} idPrefix="edit" />
    </Sheet>
  );
}

/* ------------------------- hipoglicemia guiada ------------------------- */

const FAST_CARBS = [
  '1 copo (200 ml) de suco de laranja — ~20 g',
  '3 a 4 balas de glicose/dextrose — ~15 g',
  '1 colher de sopa de mel ou açúcar — ~15 g',
  '1 copo de refrigerante comum — ~20 g',
];

export function HypoSheet({ open, onClose, initialMgdl }: { open: boolean; onClose: () => void; initialMgdl?: number }) {
  const { actions } = useApp();
  const { toast } = useToast();
  const [mgdl, setMgdl] = useState(initialMgdl ? String(initialMgdl) : '');
  const [grams, setGrams] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [resolved, setResolved] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (secondsLeft == null || secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((value) => (value == null ? null : value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const timerLabel =
    secondsLeft == null
      ? null
      : secondsLeft > 0
        ? `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`
        : 'Hora de remedir';

  const save = async () => {
    const start = Number(mgdl);
    if (!start || start < 20 || start > 600) {
      toast('Informe a glicemia do episódio', 'warning');
      return;
    }
    setSaving(true);
    try {
      await actions.addHypo(start, grams, resolved ? Number(resolved) : undefined);
      toast('Episódio de hipoglicemia registrado', 'success');
      onClose();
    } catch {
      toast('Não foi possível registrar', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Tratar hipoglicemia"
      subtitle="Regra 15-15: carboidrato rápido, espera e remede"
      icon="alert"
      footer={
        <>
          <Button variant="soft" onClick={onClose} block>Cancelar</Button>
          <Button variant="primary" disabled={saving} onClick={() => void save()} block>
            {saving ? 'Salvando…' : 'Registrar episódio'}
          </Button>
        </>
      }
    >
      <div className="stack">
        <div className="disclaimer">
          <b>Se os sintomas forem graves</b> (confusão, desmaio, convulsão) ou você não conseguir
          engolir, peça ajuda e procure atendimento de emergência. Este guia não substitui o
          plano combinado com sua equipe de saúde.
        </div>
        <div className="field-row">
          <Field label="Glicemia agora (mg/dL)" htmlFor="hypo-mgdl">
            <input id="hypo-mgdl" className="input" type="number" inputMode="numeric" min={20} max={600} value={mgdl} onChange={(event) => setMgdl(event.target.value)} placeholder="Ex.: 62" />
          </Field>
          <Field label="Carboidrato rápido (g)" htmlFor="hypo-grams">
            <NumberInput id="hypo-grams" value={grams} onChange={setGrams} />
          </Field>
        </div>
        <div className="stack" style={{ gap: 6 }}>
          <span className="small strong">Opções rápidas (~15 g)</span>
          {FAST_CARBS.map((item) => (
            <span key={item} className="small muted">• {item}</span>
          ))}
        </div>
        {secondsLeft == null ? (
          <Button variant="primary" icon="clock" onClick={() => setSecondsLeft(15 * 60)} block>
            Já tratei — iniciar espera de 15 min
          </Button>
        ) : (
          <div className="stack" style={{ gap: 8, textAlign: 'center' }}>
            <div className="num" style={{ fontSize: '2.2rem', fontWeight: 700 }}>{timerLabel}</div>
            <span className="small muted">
              {secondsLeft > 0
                ? 'Aguarde sem comer mais nada (a não ser que os sintomas piorem).'
                : 'Remeda a glicemia. Se continuar abaixo de 70, repita o tratamento.'}
            </span>
            {secondsLeft > 0 ? (
              <Button variant="ghost" onClick={() => setSecondsLeft(0)} block>Remedir agora</Button>
            ) : null}
          </div>
        )}
        <Field label="Glicemia após o tratamento (mg/dL)" htmlFor="hypo-resolved" hint="Preencha ao remedir; entra também no histórico de glicemia">
          <input id="hypo-resolved" className="input" type="number" inputMode="numeric" min={20} max={600} value={resolved} onChange={(event) => setResolved(event.target.value)} placeholder="Ex.: 95" />
        </Field>
      </div>
    </Sheet>
  );
}
