(() => {
const prefersReducedMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);const $=s=>document.querySelector(s), canvas=$('#labCanvas'), ctx=canvas.getContext('2d'), graphCanvas=$('#graphCanvas'), graphCtx=graphCanvas.getContext('2d');
const catalog={
 spring:{area:'mechanics',tag:'МЕХАНИКА · ДИНАМИКА',title:'Сила упругости',desc:'Измени жёсткость и деформацию пружины.',params:[{key:'k',label:'Жёсткость k',min:10,max:100,step:1,val:40,unit:'Н/м'},{key:'dx',label:'Деформация |x|',min:0,max:1,step:.01,val:.5,unit:'м'}],formula:'Fупр = −kx',explain:'Сила упругости направлена против деформации.'},
 friction:{area:'mechanics',tag:'МЕХАНИКА · ДИНАМИКА',title:'Сила трения',desc:'Тележка стартует из покоя. Для расчёта трения принято g = 10 м/с².',params:[{key:'mf',label:'Масса m',min:1,max:10,step:.1,val:3,unit:'кг'},{key:'mu',label:'Коэффициент трения μ',min:.05,max:1,step:.01,val:.3,unit:''},{key:'pull',label:'Тяга Fт',min:0,max:60,step:1,val:20,unit:'Н'}],formula:'Fтр,max = μN = μmg · ΣFₓ = Fт − Fтр · a = ΣFₓ/m',explain:'Тележка начинается из покоя. Если тяга не превышает максимальную силу трения покоя, трение уравновешивает тягу и тележка не движется. Когда тяга превышает трение, результирующая сила направлена вправо и тележка ускоряется.'},
 buoyancy:{area:'mechanics',tag:'МЕХАНИКА · ДИНАМИКА',title:'Сила Архимеда',desc:'Меняй объём и плотности тела и жидкости, сравни выталкивающую силу с весом. Принято g = 10 м/с².',params:[{key:'vol',label:'Объём V',min:.001,max:.02,step:.001,val:.008,unit:'м³'},{key:'rho',label:'Плотность жидкости ρж',min:500,max:1400,step:10,val:1000,unit:'кг/м³'},{key:'rbody',label:'Плотность тела ρт',min:400,max:1800,step:10,val:700,unit:'кг/м³'}],formula:'FА = ρжgVпогр',explain:'Выталкивающая сила равна весу вытесненной жидкости. Принято g = 10 м/с².'},
 incline:{area:'mechanics',tag:'МЕХАНИКА · ДИНАМИКА',title:'Наклонная плоскость · тяжесть и реакция опоры',desc:'Угол меняет реакцию опоры и компоненту тяжести вдоль наклонной. Принято g = 10 м/с².',params:[{key:'incl',label:'Угол α',min:0,max:60,step:1,val:25,unit:'°'},{key:'mi',label:'Масса m',min:1,max:10,step:.1,val:4,unit:'кг'}],formula:'Fтяж = mg · N = mg cos α',explain:'Сила тяжести направлена вертикально вниз; N = mgcosα, составляющая вдоль плоскости mg sinα.'},
 newton:{area:'mechanics',tag:'МЕХАНИКА · ДИНАМИКА',title:'Второй закон Ньютона · тележка и система сил',desc:'На тележку действуют несколько горизонтальных сил, тяжесть и реакция опоры. Их векторная сумма равна m·a. Принято g = 10 м/с².',params:[{key:'f1',label:'F₁ вправо',min:0,max:30,step:1,val:12,unit:'Н'},{key:'f2',label:'F₂ вправо',min:0,max:30,step:1,val:5,unit:'Н'},{key:'f5',label:'F₅ вправо',min:0,max:25,step:1,val:3,unit:'Н'},{key:'f3',label:'F₃ влево',min:0,max:30,step:1,val:4,unit:'Н'},{key:'fres',label:'Сопротивление F₄ влево',min:0,max:20,step:1,val:2,unit:'Н'},{key:'f6',label:'F₆ влево',min:0,max:25,step:1,val:1,unit:'Н'},{key:'massN',label:'Масса m',min:1,max:12,step:.1,val:3,unit:'кг'},],formula:'ΣFₓ = F₁ + F₂ + F₅ − F₃ − F₄ − F₆ = ma · ΣFᵧ = N − mg = 0',explain:'Складывай силы с учётом направлений. ΣF=ma. Принято g = 10 м/с².'}, staticsForces:{area:'mechanics',tag:'МЕХАНИКА · СТАТИКА',title:'Равновесие груза на двух тросах',desc:'Меняй массу груза и углы тросов. Модель показывает, как силы натяжения уравновешивают вес груза.',params:[{key:'mS',label:'Масса груза m',min:1,max:20,step:.5,val:5,unit:'кг'},{key:'aS',label:'Угол левого троса α',min:20,max:80,step:1,val:45,unit:'°'},{key:'bS',label:'Угол правого троса β',min:20,max:80,step:1,val:45,unit:'°'}],formula:'ΣFₓ = −T₁cosα + T₂cosβ = 0 · ΣFᵧ = T₁sinα + T₂sinβ − mg = 0',explain:'Углы отсчитываются от горизонтали. Принято g = 10 м/с². Направления и длины стрелок показывают силы, действующие на узел.'}, staticsLever:{area:'mechanics',tag:'МЕХАНИКА · СТАТИКА',title:'Рычаг и момент силы',desc:'Измени массу груза и плечи сил. Подбери усилие, которое удерживает рычаг в равновесии.',params:[{key:'mL',label:'Масса груза m',min:1,max:20,step:.5,val:5,unit:'кг'},{key:'aL',label:'Плечо груза l₁',min:.2,max:1.5,step:.05,val:.6,unit:'м'},{key:'bL',label:'Плечо усилия l₂',min:.2,max:1.5,step:.05,val:1.2,unit:'м'}],formula:'M = Fl · ΣM = 0 · F·l₂ = mgl₁',explain:'Это рычаг второго рода: точка опоры находится на одном конце, груз — между опорой и точкой приложения усилия. Усилие направлено вверх. В равновесии моменты сил равны. Принято g = 10 м/с².'}, staticsBeam:{area:'mechanics',tag:'МЕХАНИКА · СТАТИКА',title:'Балка на двух опорах',desc:'Перемещай груз и меняй массы балки и груза. Наблюдай, как меняются реакции опор.',params:[{key:'mB',label:'Масса балки mб',min:1,max:20,step:.5,val:8,unit:'кг'},{key:'mP',label:'Масса груза mг',min:1,max:20,step:.5,val:6,unit:'кг'},{key:'xP',label:'Положение груза x/L',min:.1,max:.9,step:.01,val:.5,unit:''}],formula:'Rₐ + Rᵦ = (mб + mг)g · ΣMₐ = 0',explain:'Балка однородная, её вес приложен к середине. Груз стоит на расстоянии x от левой опоры. Принято g = 10 м/с².'}, uniform:{area:'mechanics',tag:'МЕХАНИКА · КИНЕМАТИКА',title:'Равномерное движение',desc:'Постоянная скорость: меняй скорость и наблюдай за путём и координатой.',params:[{key:'vu',label:'Скорость v',min:0,max:15,step:.1,val:5,unit:'м/с'}],formula:'s = vt · x = x₀ + vt',explain:'При равномерном движении скорость постоянна, за равные промежутки времени тело проходит равные пути.'}, freefall:{area:'mechanics',tag:'МЕХАНИКА · КИНЕМАТИКА',title:'Свободное падение',desc:'Тело падает без сопротивления воздуха. Принято g = 10 м/с².',params:[{key:'hf',label:'Высота h₀',min:5,max:100,step:1,val:40,unit:'м'},],formula:'v = gt · h = h₀ − gt²/2',explain:'Принято g = 10 м/с²; ускорение и скорость направлены вниз.'}, motion:{area:'mechanics',tag:'МЕХАНИКА · КИНЕМАТИКА',title:'Равноускоренное движение',desc:'Измени начальную скорость или ускорение и наблюдай, как меняется положение автомобиля.',params:[{key:'v0',label:'Начальная скорость v₀',min:0,max:12,step:.1,val:2,unit:'м/с'},{key:'a',label:'Ускорение a',min:0,max:4,step:.1,val:1,unit:'м/с²'}],formula:'s = v₀t + at²/2',explain:'При ускорении скорость растёт со временем. За равные промежутки времени автомобиль проходит всё большие расстояния.'},
 circular:{area:'mechanics',tag:'МЕХАНИКА · КИНЕМАТИКА',title:'Движение по окружности',desc:'Измени радиус траектории и скорость. Наблюдай за вращением тела и центростремительным ускорением.',params:[{key:'r',label:'Радиус R',min:1,max:10,step:.5,val:4,unit:'м'},{key:'vc',label:'Скорость v',min:.5,max:12,step:.1,val:4,unit:'м/с'}],formula:'ω = v/R · aₙ = v²/R · T = 2πR/v',explain:'При равномерном движении по окружности модуль скорости постоянен, но её направление меняется. Центростремительное ускорение направлено к центру окружности.'},
 projectile:{area:'mechanics',tag:'МЕХАНИКА · КИНЕМАТИКА',title:'Баллистика · движение тела под углом',desc:'Измени начальную скорость, угол броска и высоту. Модель без сопротивления воздуха; принято g = 10 м/с².',params:[{key:'vp',label:'Начальная скорость v₀',min:1,max:30,step:.5,val:15,unit:'м/с'},{key:'angle',label:'Угол броска θ',min:10,max:80,step:1,val:45,unit:'°'},{key:'h0',label:'Начальная высота h₀',min:0,max:10,step:.5,val:0,unit:'м'}],formula:'x = v₀cosθ · t · y = h₀ + v₀sinθ · t − gt²/2',explain:'Без сопротивления воздуха горизонтальная скорость постоянна, а вертикальная меняется под действием ускорения свободного падения g.'},
 energy:{area:'mechanics',tag:'МЕХАНИКА · ЭНЕРГИЯ',title:'Кинетическая и потенциальная энергия',desc:'Шар скользит по наклонной без трения. Принято g = 10 м/с².',params:[{key:'m',label:'Масса m',min:.2,max:5,step:.1,val:1,unit:'кг'},{key:'h',label:'Высота h',min:1,max:10,step:.1,val:5,unit:'м'}],formula:'Eₖ = mv²/2 · Eₚ = mgh · E = Eₖ + Eₚ',explain:'В модели без трения полная механическая энергия сохраняется: Eₖ + Eₚ = const.'},energyPend:{area:'mechanics',tag:'МЕХАНИКА · ЭНЕРГИЯ',title:'Маятник: превращение энергии',desc:'Шар маятника переходит из крайнего положения к нижней точке; потенциальная энергия превращается в кинетическую.',params:[{key:'m',label:'Масса m',min:.2,max:5,step:.1,val:1,unit:'кг'},{key:'h',label:'Высота подъёма h',min:1,max:6,step:.1,val:3,unit:'м'}],formula:'mgh = mv²/2 + mghₙ · E = const',explain:'Без сопротивления воздуха энергия сохраняется. Длина маятника фиксирована (12 м); высота h задаёт амплитуду, период приближённо скорректирован для конечного угла.'},
energyFall:{area:'mechanics',tag:'МЕХАНИКА · ЭНЕРГИЯ',title:'Падение шара: энергия',desc:'Шар падает с высоты; потенциальная энергия превращается в кинетическую.',params:[{key:'m',label:'Масса m',min:.2,max:5,step:.1,val:1,unit:'кг'},{key:'h',label:'Высота h',min:1,max:10,step:.1,val:5,unit:'м'}],formula:'Eₚ = mgh · Eₖ = mv²/2 · E = const',explain:'В свободном падении без сопротивления воздуха сумма кинетической и потенциальной энергии постоянна.'},
oscPend:{area:'mechanics',tag:'МЕХАНИКА · КОЛЕБАНИЯ И ВОЛНЫ',title:"Математический маятник",desc:"Меняй длину маятника и начальное отклонение.",params:[{"key":"lp","label":"Длина l","min":0.2,"max":3,"step":0.05,"val":1,"unit":"м"},{"key":"ap","label":"Угол θ₀","min":5,"max":40,"step":1,"val":25,"unit":"°"}],formula:"T = 2π√(l/g)",explain:"Модель малых углов; принято g = 10 м/с²."},oscSpring:{area:'mechanics',tag:'МЕХАНИКА · КОЛЕБАНИЯ И ВОЛНЫ',title:"Пружинный маятник",desc:"Колебания груза на пружине.",params:[{"key":"ms","label":"Масса m","min":0.2,"max":5,"step":0.1,"val":1,"unit":"кг"},{"key":"ks","label":"Жёсткость k","min":5,"max":100,"step":1,"val":25,"unit":"Н/м"},{"key":"xs","label":"Амплитуда A","min":0.1,"max":1,"step":0.05,"val":0.5,"unit":"м"}],formula:"T = 2π√(m/k)",explain:"Период зависит от массы и жёсткости пружины."},oscHarm:{area:'mechanics',tag:'МЕХАНИКА · КОЛЕБАНИЯ И ВОЛНЫ',title:"Гармонические колебания",desc:"Сравни математический и пружинный маятники: оба совершают гармонические колебания.",params:[{"key":"Ah","label":"Амплитуда A","min":0.1,"max":2,"step":0.1,"val":1,"unit":"м"},{"key":"Th","label":"Период T","min":0.5,"max":5,"step":0.1,"val":2,"unit":"с"}],formula:"x(t) = A cos(2πt/T)",explain:"Оба осциллятора движутся по гармоническому закону: сравни угловое движение маятника и вертикальное движение груза на пружине."},oscDamped:{area:'mechanics',tag:'МЕХАНИКА · КОЛЕБАНИЯ И ВОЛНЫ',title:"Затухающие колебания",desc:"Наблюдай затухание одновременно на математическом и пружинном маятниках.",params:[{"key":"Ad","label":"A₀","min":0.1,"max":2,"step":0.1,"val":1,"unit":"м"},{"key":"Td","label":"Период T","min":0.5,"max":4,"step":0.1,"val":2,"unit":"с"},{"key":"bd","label":"Затухание β","min":0,"max":1,"step":0.05,"val":0.25,"unit":"1/с"}],formula:"x(t) = A₀e^(−βt) cos(ωt)",explain:"Сопротивление уменьшает амплитуду обоих осцилляторов по экспоненциальному закону; энергия механических колебаний рассеивается."},oscRes:{area:'mechanics',tag:'МЕХАНИКА · КОЛЕБАНИЯ И ВОЛНЫ',title:"Резонанс",desc:"Периодический привод раскачивает груз на пружине. Настрой частоту привода на собственную частоту системы и сравни амплитуду.",params:[{"key":"Fr","label":"Сила привода F₀","min":0.1,"max":5,"step":0.1,"val":1,"unit":"Н"},{"key":"wr","label":"Частота привода ω","min":0.2,"max":5,"step":0.1,"val":2,"unit":"рад/с"},{"key":"br","label":"Затухание β","min":0.1,"max":1,"step":0.05,"val":0.3,"unit":"1/с"}],formula:"A(ω) = F₀ / √((ω₀²−ω²)² + (2βω)²)",explain:"Внешний привод периодически движет опору пружины. При совпадении частоты привода с собственной частотой груза амплитуда становится наибольшей; затухание ограничивает рост."},oscWave:{area:'mechanics',tag:'МЕХАНИКА · КОЛЕБАНИЯ И ВОЛНЫ',title:"Бегущая механическая волна",desc:"Измени амплитуду, длину волны и скорость распространения.",params:[{"key":"Aw","label":"Амплитуда A","min":0.1,"max":1,"step":0.05,"val":0.5,"unit":"м"},{"key":"lw","label":"Длина λ","min":1,"max":8,"step":0.1,"val":4,"unit":"м"},{"key":"vw","label":"Скорость v","min":1,"max":10,"step":0.1,"val":3,"unit":"м/с"}],formula:"v = λf · T = 1/f",explain:"Механическая волна переносит энергию в среде."},oscStanding:{area:'mechanics',tag:'МЕХАНИКА · КОЛЕБАНИЯ И ВОЛНЫ',title:"Стоячая волна",desc:"Наблюдай узлы и пучности на струне.",params:[{"key":"As","label":"Амплитуда A","min":0.1,"max":1,"step":0.05,"val":0.5,"unit":"м"},{"key":"Ls","label":"Длина L","min":2,"max":10,"step":0.1,"val":6,"unit":"м"},{"key":"ns","label":"Гармоника n","min":1,"max":5,"step":1,"val":2,"unit":""},{"key":"vst","label":"Скорость волны v","min":1,"max":10,"step":0.1,"val":3,"unit":"м/с"}],formula:"λₙ = 2L/n",explain:"Стоячая волна возникает при наложении встречных волн; узлы неподвижны."},oscSound:{area:'mechanics',tag:'МЕХАНИКА · КОЛЕБАНИЯ И ВОЛНЫ',title:"Звуковая волна",desc:"Схематическая модель звука с управлением частотой.",params:[{"key":"Fs","label":"Частота f","min":100,"max":1000,"step":10,"val":440,"unit":"Гц"},{"key":"Vs","label":"Скорость v","min":300,"max":360,"step":1,"val":343,"unit":"м/с"}],formula:"λ = v/f",explain:"Звук — продольная механическая волна; скорость задана параметром, ориентир для воздуха 343 м/с."}, collision:{area:'mechanics',tag:'МЕХАНИКА · ЗАКОНЫ СОХРАНЕНИЯ',title:'Столкновения тел',desc:'Выбери упругое или абсолютно неупругое столкновение и сравни результаты.',params:[{key:'m1',label:'Масса m₁',min:.5,max:10,step:.1,val:2,unit:'кг'},{key:'v1',label:'Скорость v₁',min:-8,max:8,step:.1,val:3,unit:'м/с'},{key:'m2',label:'Масса m₂',min:.5,max:10,step:.1,val:3,unit:'кг'},{key:'v2',label:'Скорость v₂',min:-8,max:8,step:.1,val:-2,unit:'м/с'}],formula:'p₁ + p₂ = p₁′ + p₂′',explain:'При упругом столкновении сохраняются импульс и кинетическая энергия. При абсолютно неупругом тела после столкновения движутся вместе, импульс сохраняется, кинетическая энергия уменьшается.'},impulse:{area:'mechanics',tag:'МЕХАНИКА · ЗАКОНЫ СОХРАНЕНИЯ',title:'Импульс силы',desc:'Измени силу, длительность воздействия и начальную скорость.',params:[{key:'mi',label:'Масса m',min:.5,max:10,step:.1,val:2,unit:'кг'},{key:'Fi',label:'Сила F',min:0,max:50,step:1,val:10,unit:'Н'},{key:'ti',label:'Время Δt',min:.1,max:5,step:.1,val:1,unit:'с'},{key:'v0i',label:'Начальная скорость v₀',min:-8,max:8,step:.1,val:0,unit:'м/с'}],formula:'J = FΔt = Δp',explain:'Импульс силы равен изменению импульса тела при постоянной силе.'}, ohm:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЦЕПИ',title:'Закон Ома',desc:'Измени напряжение и сопротивление, следи за током и движением зарядов в цепи.',params:[{key:'U',label:'Напряжение U',min:1,max:24,step:1,val:12,unit:'В'},{key:'R',label:'Сопротивление R',min:1,max:24,step:1,val:6,unit:'Ом'}],formula:'I = U/R',explain:'Реальная последовательная цепь: источник, ключ, амперметр и резистор. Вольтметр подключён параллельно резистору.'},
 series:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЦЕПИ',title:'Последовательное соединение',desc:'Два резистора в одной цепи: ток одинаков, напряжения складываются.',params:[{key:'Us',label:'Напряжение U',min:1,max:24,step:1,val:12,unit:'В'},{key:'R1s',label:'R₁',min:1,max:20,step:1,val:4,unit:'Ом'},{key:'R2s',label:'R₂',min:1,max:20,step:1,val:8,unit:'Ом'}],formula:'Rобщ = R₁ + R₂ · I = U/Rобщ',explain:'Последовательно соединённые элементы пропускают одинаковый ток. Сумма падений напряжения равна напряжению источника.'},
parallel:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЦЕПИ',title:'Параллельное соединение',desc:'Две ветви: напряжение одинаковое, ток разделяется.',params:[{key:'Up',label:'Напряжение U',min:1,max:24,step:1,val:12,unit:'В'},{key:'R1p',label:'R₁',min:1,max:20,step:1,val:6,unit:'Ом'},{key:'R2p',label:'R₂',min:1,max:20,step:1,val:12,unit:'Ом'}],formula:'1/Rобщ = 1/R₁ + 1/R₂',explain:'В параллельных ветвях напряжение одинаково. Общий ток равен сумме токов ветвей.'},
power:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · МОЩНОСТЬ',title:'Мощность электрического тока',desc:'Влияние напряжения и сопротивления на мощность.',params:[{key:'Uw',label:'Напряжение U',min:1,max:24,step:1,val:12,unit:'В'},{key:'Rw',label:'Сопротивление R',min:1,max:30,step:1,val:6,unit:'Ом'}],formula:'P = UI = U²/R',explain:'Мощность показывает, сколько энергии передаётся или преобразуется за единицу времени.'},
heating:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ТЕПЛОВОЙ ЭФФЕКТ',title:'Закон Джоуля — Ленца',desc:'Изменяй силу тока, сопротивление и время.',params:[{key:'Ih',label:'Ток I',min:.1,max:5,step:.1,val:2,unit:'А'},{key:'Rh',label:'Сопротивление R',min:1,max:20,step:1,val:5,unit:'Ом'},{key:'th',label:'Время t',min:1,max:60,step:1,val:10,unit:'с'}],formula:'Q = I²Rt',explain:'Количество теплоты зависит от квадрата силы тока, сопротивления и времени.'},

electroCharges:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЭЛЕКТРОСТАТИКА',title:'Электрические заряды и закон Кулона',desc:'Изменяй знаки и величины зарядов и расстояние между ними. Заряды одинакового знака отталкиваются, разных знаков притягиваются.',params:[{key:'q1',label:'Заряд q₁',min:-5,max:5,step:.1,val:2,unit:'мкКл'},{key:'q2',label:'Заряд q₂',min:-5,max:5,step:.1,val:-2,unit:'мкКл'},{key:'rq',label:'Расстояние r',min:1,max:10,step:.1,val:4,unit:'см'}],formula:'F = k|q₁q₂|/r²',explain:'Закон Кулона: сила зависит от произведения модулей зарядов и обратно пропорциональна квадрату расстояния. Направление силы определяется знаками зарядов.'},
electroField:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЭЛЕКТРОСТАТИКА',title:'Электрическое поле точечного заряда',desc:'Наблюдай направление и изменение напряжённости поля при изменении заряда и расстояния.',params:[{key:'qE',label:'Заряд Q',min:-5,max:5,step:.1,val:3,unit:'мкКл'},{key:'rE',label:'Расстояние r',min:1,max:10,step:.1,val:3,unit:'см'}],formula:'E = k|Q|/r²',explain:'Вектор E направлен от положительного заряда и к отрицательному. Напряжённость уменьшается с расстоянием.'},
electroVoltage:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЭЛЕКТРОСТАТИКА',title:'Разность потенциалов и поле между пластинами',desc:'Измени напряжение и расстояние между пластинами конденсатора, сравни напряжённость поля.',params:[{key:'Vpl',label:'Напряжение U',min:1,max:100,step:1,val:24,unit:'В'},{key:'dpl',label:'Расстояние d',min:1,max:20,step:1,val:5,unit:'см'}],formula:'E = U/d',explain:'В идеальном поле между параллельными пластинами напряжённость приблизительно постоянна, а направление — от плюса к минусу.'},
capacitor:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЭЛЕКТРОСТАТИКА',title:'Конденсатор и запас энергии',desc:'Меняй ёмкость и напряжение, наблюдай заряд и энергию, запасённую в конденсаторе.',params:[{key:'Ccap',label:'Ёмкость C',min:1,max:100,step:1,val:20,unit:'мкФ'},{key:'Ucap',label:'Напряжение U',min:1,max:100,step:1,val:12,unit:'В'}],formula:'Q = CU · W = CU²/2',explain:'Конденсатор хранит заряд и энергию в электрическом поле. При увеличении ёмкости или напряжения запас энергии растёт.'},
magWire:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · МАГНИТНОЕ ПОЛЕ',title:'Магнитное поле прямого проводника',desc:'Изменяй ток и расстояние от провода. Направление поля определяется правилом правой руки.',params:[{key:'Iw',label:'Ток I',min:1,max:10,step:.5,val:4,unit:'А'},{key:'rw',label:'Расстояние r',min:1,max:10,step:.5,val:3,unit:'см'}],formula:'B = μ₀I/(2πr)',explain:'Линии магнитного поля вокруг прямого проводника — окружности. Правило правой руки: большой палец по направлению условного тока, согнутые пальцы показывают направление B.'},
magCoil:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · МАГНИТНОЕ ПОЛЕ',title:'Магнитное поле катушки',desc:'Витки показаны отдельно, стрелки на проволоке показывают направление тока. Меняй N, ток и длину катушки.',params:[{key:'Ncoil',label:'Число витков N',min:10,max:200,step:10,val:100,unit:''},{key:'Icoil',label:'Ток I (знак задаёт направление)',min:-5,max:5,step:.1,val:2,unit:'А'},{key:'Lcoil',label:'Длина катушки l',min:10,max:50,step:1,val:25,unit:'см'}],formula:'B = μ₀NI/l = μ₀nI',explain:'Правило правой руки: обхвати катушку пальцами по направлению тока в витках — большой палец покажет направление B внутри и северный полюс N. При изменении знака I полюса меняются местами.'},
magAmpere:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · МАГНИТНОЕ ПОЛЕ',title:'Сила Ампера',desc:'Проводник с током в магнитном поле испытывает силу. Меняй ток, поле, длину и угол.',params:[{key:'Ia',label:'Ток I',min:1,max:10,step:.5,val:4,unit:'А'},{key:'Ba',label:'Индукция B',min:.1,max:2,step:.1,val:.5,unit:'Тл'},{key:'La',label:'Длина L',min:1,max:10,step:1,val:5,unit:'см'},{key:'angA',label:'Угол α',min:0,max:180,step:5,val:90,unit:'°'}],formula:'F = BIL sin α',explain:'Правило левой руки помогает определить направление силы Ампера: поле входит в ладонь, четыре пальца по току, отставленный большой палец показывает силу.'},
magLorentz:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · МАГНИТНОЕ ПОЛЕ',title:'Сила Лоренца',desc:'Измени знак и модуль заряда, скорость, магнитную индукцию и угол между v и B.',params:[{key:'qL',label:'Заряд q',min:-10,max:10,step:1,val:2,unit:'мкКл'},{key:'vL',label:'Скорость v',min:0,max:10,step:.5,val:4,unit:'м/с'},{key:'BL',label:'Индукция B',min:0,max:2,step:.1,val:.5,unit:'Тл'},{key:'angL',label:'Угол α',min:0,max:180,step:5,val:90,unit:'°'}],formula:'F = |q|vB sin α',explain:'Модуль силы равен |q|vB·sin α. Для положительного заряда направление задаёт v×B, для отрицательного — противоположное. Сила перпендикулярна и v, и B.'},
magCurrents:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · МАГНИТНОЕ ПОЛЕ',title:'Взаимодействие параллельных токов',desc:'Сравни направление токов в проводниках и силу их взаимодействия.',params:[{key:'Ic1',label:'Ток I₁',min:1,max:10,step:.5,val:4,unit:'А'},{key:'Ic2',label:'Ток I₂',min:1,max:10,step:.5,val:3,unit:'А'},{key:'dc',label:'Расстояние d',min:1,max:10,step:.5,val:4,unit:'см'},{key:'dirC',label:'Направление I₂',min:0,max:1,step:1,val:0,unit:'(0 — одинаковое, 1 — противоположное)'}],formula:'F/L = μ₀I₁I₂/(2πd)',explain:'Параллельные токи одного направления притягиваются, противоположного направления отталкиваются.'},
indFlux:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЭЛЕКТРОМАГНИТНАЯ ИНДУКЦИЯ',title:'Магнитный поток',desc:'Измени индукцию, площадь контура и угол между полем и нормалью к поверхности.',params:[{key:'Bind',label:'Индукция B',min:.1,max:2,step:.1,val:.5,unit:'Тл'},{key:'Aind',label:'Площадь S',min:1,max:20,step:1,val:10,unit:'см²'},{key:'phiAng',label:'Угол θ',min:0,max:90,step:5,val:0,unit:'°'}],formula:'Φ = BS cos θ',explain:'Магнитный поток характеризует поле через поверхность. Угол θ здесь задан между B и нормалью к поверхности.'},
indFaraday:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЭЛЕКТРОМАГНИТНАЯ ИНДУКЦИЯ',title:'Закон электромагнитной индукции Фарадея',desc:'Двигай магнит через катушку. Изменение положения и скорости меняет магнитный поток и ЭДС; останови магнит — ЭДС станет нулевой.',params:[{key:'Nind',label:'Число витков N',min:10,max:200,step:10,val:100,unit:''},{key:'zind',label:'Положение магнита x',min:-20,max:20,step:1,val:-10,unit:'см'},{key:'vind',label:'Скорость магнита v',min:-2,max:2,step:.1,val:1,unit:'м/с'},{key:'aind',label:'Радиус катушки a',min:3,max:8,step:.5,val:5,unit:'см'},{key:'Rind',label:'Сопротивление R',min:10,max:100,step:5,val:20,unit:'Ом'}],formula:'ε = −N·dΦ₁/dt',explain:'Упрощённая модель осевого магнита: поток через виток зависит от расстояния x. ЭДС появляется только при изменении потока. Чем быстрее движется магнит и больше витков, тем больше |ε|.'},
indLenz:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЭЛЕКТРОМАГНИТНАЯ ИНДУКЦИЯ',title:'Правило Ленца',desc:'Наблюдай за магнитом, катушкой и током. Индукционный ток создаёт поле, противодействующее изменению магнитного потока.',params:[{key:'Nind',label:'Число витков N',min:10,max:200,step:10,val:100,unit:''},{key:'zind',label:'Положение магнита x',min:-20,max:20,step:1,val:-10,unit:'см'},{key:'vind',label:'Скорость магнита v',min:-2,max:2,step:.1,val:1,unit:'м/с'},{key:'aind',label:'Радиус катушки a',min:3,max:8,step:.5,val:5,unit:'см'},{key:'Rind',label:'Сопротивление R',min:10,max:100,step:5,val:20,unit:'Ом'}],formula:'Bинд противодействует изменению Φ; ε = −N·dΦ₁/dt',explain:'Когда магнит приближается, катушка препятствует увеличению потока; когда удаляется — препятствует его уменьшению. Поэтому сила со стороны катушки тормозит магнит в обоих случаях.'},
indTransformer:{area:'electricity',tag:'ЭЛЕКТРОДИНАМИКА · ЭЛЕКТРОМАГНИТНАЯ ИНДУКЦИЯ',title:'Трансформатор',desc:'Меняй напряжение на первичной обмотке и число витков обеих обмоток.',params:[{key:'Utr',label:'Напряжение U₁',min:1,max:120,step:1,val:24,unit:'В'},{key:'N1tr',label:'Витки N₁',min:10,max:500,step:10,val:100,unit:''},{key:'N2tr',label:'Витки N₂',min:10,max:500,step:10,val:200,unit:''}],formula:'U₂/U₁ = N₂/N₁',explain:'Идеальный трансформатор изменяет переменное напряжение в соответствии с отношением числа витков. Он работает благодаря переменному магнитному потоку.'},
reflection:{area:'optics',tag:'ОПТИКА · ОТРАЖЕНИЕ',title:'Отражение света',desc:'Измени угол падения на зеркало.',params:[{key:'ar',label:'Угол падения α',min:5,max:80,step:1,val:35,unit:'°'}],formula:'α = β',explain:'Угол отражения равен углу падения. Углы измеряются от нормали.'},
lens:{area:'optics',tag:'ОПТИКА · ЛИНЗЫ',title:'Собирающая линза',desc:'Красная стрелка — предмет. Лучи выходят из её вершины, проходят через линзу и строят изображение.',params:[{key:'fl',label:'Фокусное расстояние F',min:5,max:40,step:1,val:15,unit:'см'},{key:'do',label:'Расстояние до предмета d',min:10,max:80,step:1,val:40,unit:'см'}],formula:'1/F = 1/d + 1/f',explain:'Положение изображения определяется формулой тонкой линзы; тип и размер изображения зависят от положения предмета.'},diverging:{area:'optics',tag:'ОПТИКА · ЛИНЗЫ',title:'Рассеивающая линза',desc:'Красная стрелка — предмет. После линзы лучи расходятся, а их продолжения показывают мнимое изображение.',params:[{key:'fd',label:'|F| фокусное расстояние',min:5,max:40,step:1,val:15,unit:'см'},{key:'dd',label:'Расстояние до предмета d',min:10,max:80,step:1,val:40,unit:'см'}],formula:'1/F = 1/d + 1/f (F < 0)',explain:'Рассеивающая линза формирует виртуальное, прямое и уменьшенное изображение.'},
prism:{area:'optics',tag:'ОПТИКА · ДИСПЕРСИЯ',title:'Дисперсия света',desc:'Первая призма разлагает белый свет на спектр, вторая перевёрнутая призма собирает цвета обратно в белый луч.',params:[{key:'dp',label:'Угол призмы',min:20,max:60,step:1,val:40,unit:'°'}],formula:'Отклонение зависит от длины волны',explain:'Разные длины волн преломляются по-разному, разделяя белый свет на цветовой спектр.'},
mirrors:{area:'optics',tag:'ОПТИКА · ЗЕРКАЛА',title:'Плоское зеркало',desc:'Красная стрелка — предмет перед зеркалом, золотая — его мнимое изображение за зеркалом. Лучи показывают ход отражения.',params:[{key:'dm',label:'Расстояние d',min:10,max:80,step:1,val:40,unit:'см'},{key:'my',label:'Смещение по вертикали y',min:-35,max:35,step:1,val:0,unit:'см'}],formula:'dизобр = dпред',explain:'Изображение плоского зеркала виртуальное, прямое, равное предмету и расположено на равном расстоянии за зеркалом.'},
 optics:{area:'optics',tag:'ОПТИКА · ПРЕЛОМЛЕНИЕ',title:'Преломление света',desc:'Изменяй угол падения α и показатель преломления первой среды n₁. Угол преломления β рассчитывается автоматически; вторая среда — стекло n₂ = 1,50.',params:[{key:'alpha',label:'Угол падения α',min:5,max:80,step:1,val:35,unit:'°'},{key:'n1',label:'Показатель первой среды n₁',min:1,max:1.45,step:.01,val:1,unit:''}],formula:'n₁ sin α = n₂ sin β · n₂ = 1,50',explain:'Угол α отсчитывается от нормали. При переходе в оптически более плотную среду луч отклоняется к нормали.'}
};
const areas={mechanics:{name:'Механика',subtitle:'Выбери один из пяти подразделов механики'},electricity:{name:'Электродинамика',subtitle:'Выбери подраздел: постоянный ток, электростатика, магнитное поле или электромагнитная индукция'},optics:{name:'Оптика',subtitle:'Отражение, преломление, линзы и дисперсия',models:['reflection','optics','lens','diverging','prism','mirrors','eye','opticalDevices','interference','diffraction']},thermo:{name:'Термодинамика',subtitle:'Выбери подраздел: МКТ, тепловые процессы или КПД'}};
catalog.staticsLever.title='Рычаги';catalog.staticsLever.desc='Точка опоры находится между грузом и приложенной силой — как у качелей.';catalog.staticsLever.explain='У рычага первого рода опора расположена между грузом и усилием. В этой схеме груз и приложенная сила направлены вниз по разные стороны опоры, поэтому их моменты противоположны и в равновесии равны. Принято g = 10 м/с².';

const electricGroups={dc:{title:'Постоянный электрический ток',description:'Цепи, закон Ома, соединения, мощность и нагрев.',models:['ohm','series','parallel','power','heating']},electrostatics:{title:'Электростатика',description:'Заряды, силы, поле, потенциал и конденсаторы.',models:['electroCharges','electroField','electroVoltage','capacitor']},magnetic:{title:'Магнитное поле',description:'Поля токов, катушки, взаимодействие токов и силы на ток/заряд.',models:['magWire','magCoil','magAmpere','magLorentz','magCurrents']},induction:{title:'Электромагнитная индукция',description:'Магнитный поток, ЭДС индукции, правило Ленца и трансформатор.',models:['indFlux','indFaraday','indLenz','indTransformer']}};
let active=null,pressureMode='solid',machineMode='lever',pulleyType='fixed',heatMode='conductivity',leverType='first',values={},elapsed=0,paused=false,raf=0,last=0,frictionVel=0,frictionPos=0,newtonVel=0,newtonPos=0,trailPoints=[],trailOn=true,lastTrailTime=-1;
function renderDynamicsCards(){const ks=['spring','friction','buoyancy','newton'],ic={'spring':'F = kx','friction':'Fтр','buoyancy':'FА','newton':'F = ma'};$('#modelGrid').innerHTML=ks.map(k=>{const m=catalog[k];return `<article class="model-card"><div class="mini">${ic[k]}</div><h3>${m.title}</h3><p>${m.desc}</p><button data-model="${k}">Открыть модель</button></article>`}).join('');}function renderModels(keys){$('#modelGrid').innerHTML=keys.map(k=>{const m=catalog[k],icon=k.startsWith('th')?'Q → A':k.startsWith('osc')?'x(t)':k==='energy'?'Eₖ + Eₚ':k==='motion'?'s(t)':k==='circular'?'v²/R':k==='projectile'?'y(x)':k.startsWith('statics')?'ΣF = 0':k==='ohm'?'I = U/R':'α → β';return `<article class="model-card"><div class="mini">${icon}</div><h3>${m.title}</h3><p>${m.desc}</p><button data-model="${k}">Открыть модель</button></article>`}).join('');}
let currentArea='mechanics';
function showArea(id){currentArea=id;const a=areas[id];$('#models').classList.remove('hidden');$('#areaKicker').textContent=a.name.toUpperCase();$('#areaTitle').textContent=a.subtitle;$('#mechanicsSubsections').classList.remove('hidden');$('#modelGrid').classList.add('hidden');const sg=$('#mechanicsSubsections').querySelector('.subsection-grid');if(id==='mechanics'){$('#subsectionContent').classList.add('hidden');if(sg){sg.innerHTML='<button class="subsection-card" data-subsection="kinematics"><span class="subsection-icon"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="4" fill="currentColor"/><ellipse cx="24" cy="24" rx="19" ry="9" transform="rotate(-32 24 24)" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="39" cy="14" r="3" fill="currentColor"/></svg></span><h3>Кинематика</h3><p>Описывает движение тел без рассмотрения причин движения.</p><span>5 моделей →</span></button><button class="subsection-card" data-subsection="oscillations"><span class="subsection-icon dynamics">x(t)</span><h3>Колебания и волны</h3><p>Периодические движения, резонанс и распространение волн.</p><span>9 моделей →</span></button><button class="subsection-card" data-subsection="conservation"><span class="subsection-icon dynamics">⇄</span><h3>Законы сохранения</h3><p>Сохранение энергии, импульс, столкновения и импульс силы.</p><span>5 моделей →</span></button><button class="subsection-card" data-subsection="dynamics"><span class="subsection-icon dynamics">F</span><h3>Динамика</h3><p>Силы, взаимодействие тел и законы движения.</p><span>9 моделей →</span></button><button class="subsection-card" data-subsection="simpleMechanisms"><span class="subsection-icon dynamics">⚙</span><h3>Простые механизмы</h3><p>Рычаг, блоки и наклонная плоскость в одной лаборатории.</p><span>1 интерактивная модель →</span></button><button class="subsection-card" data-subsection="statics"><span class="subsection-icon dynamics">ΣF</span><h3>Статика</h3><p>Равновесие сил, рычаги и балки на опорах.</p><span>3 модели →</span></button>';sg.classList.remove('hidden');}}else if(id==='electricity'){if(sg){sg.innerHTML=Object.entries(electricGroups).map(([key,g])=>'<button class="subsection-card" data-subsection="'+key+'"><span class="subsection-icon dynamics">I</span><h3>'+g.title+'</h3><p>'+g.description+'</p><span>'+g.models.length+' моделей →</span></button>').join('');sg.classList.remove('hidden');}$('#subsectionContent').classList.add('hidden');}else{if(sg)sg.classList.add('hidden');$('#subsectionContent').classList.remove('hidden');$('#subsectionBack').classList.add('hidden');renderModels(a.models);$('#modelGrid').classList.remove('hidden');}$('#models').scrollIntoView({behavior:'smooth'});}
function showSubsection(id){const back=$('#subsectionBack');if(back){back.textContent='← '+(currentArea==='mechanics'?'Механика':'Электродинамика');back.onclick=()=>{const grid=$('#mechanicsSubsections').querySelector('.subsection-grid');if(grid)grid.classList.remove('hidden');$('#subsectionContent').classList.add('hidden');$('#modelGrid').classList.add('hidden');$('#models').scrollIntoView({behavior:'smooth'});};back.classList.remove('hidden');}const grid=$('#mechanicsSubsections').querySelector('.subsection-grid');if(grid)grid.classList.add('hidden');$('#subsectionContent').classList.remove('hidden');const dp=$('#dynamicsPlaceholder');if(dp)dp.classList.add('hidden');const osc=$('#oscillationsPlaceholder');if(osc)osc.classList.add('hidden');if(id==='kinematics'){renderModels(['uniform','motion','freefall','circular','projectile']);}else if(id==='oscillations'){renderModels(['oscPend','oscSpring','oscHarm','oscDamped','oscRes','oscWave','oscStanding','oscSound']);}else if(id==='conservation'){renderModels(['energy','energyPend','energyFall','collision','impulse']);}else if(id==='dynamics'){renderDynamicsCards();}else if(id==='statics'){renderModels(['staticsForces','staticsLever','staticsBeam']);}else if(electricGroups[id]){renderModels(electricGroups[id].models);}else{return;}$('#modelGrid').classList.remove('hidden');}
function formatParamValue(value){const n=Number(value);return Number.isFinite(n)?String(Number(n.toPrecision(8))):String(value);}
function syncRangeToValue(range,value,numberInput){const baseMin=Number(range.dataset.baseMin),baseMax=Number(range.dataset.baseMax),margin=Math.max(.1,Math.abs(value)*.2),integerStep=range.dataset.sliderStep==='1';let min=Math.min(baseMin,value<baseMin?value-margin:baseMin),max=Math.max(baseMax,value>baseMax?value+margin:baseMax);if(numberInput&&numberInput.min)min=Math.max(min,Number(numberInput.min));if(max<=min)max=min+1;if(integerStep){min=Math.ceil(min);max=Math.floor(max);if(max<=min)max=min+1;}range.min=String(min);range.max=String(max);const sliderValue=integerStep?Math.round(value):value;range.value=String(Math.max(min,Math.min(max,sliderValue)));}
function resetParamDynamics(){elapsed=0;if(active==='friction'){frictionVel=0;frictionPos=0;}if(active==='newton'){newtonVel=0;newtonPos=0;}}
function openModel(id){if(id==='collision')collisionMode='elastic';active=id;frictionVel=0;frictionPos=0;newtonVel=0;newtonPos=0;trailPoints=[];lastTrailTime=-1;const m=catalog[id];values={};m.params.forEach(p=>values[p.key]=p.val);elapsed=0;paused=prefersReducedMotion;$('#labTag').textContent=m.tag;$('#labTitle').textContent=m.title;$('#labDesc').textContent=m.desc;$('#formula').textContent=m.formula;$('#explain').textContent=m.explain;$('#play').textContent=paused?'Продолжить':'Пауза';$('#params').innerHTML=m.params.map(p=>{const isAngle=/угол/i.test(p.label),numberMin=isAngle?0:(p.min>0?1e-12:p.min===0?0:null),minAttr=numberMin===null?'':' min="'+numberMin+'"',integerRange=Number.isInteger(p.step),rangeMin=p.min,rangeMax=p.max,rangeStep=p.step||'any';return '<div class="param"><label><span>'+p.label+'</span><b id="val-'+p.key+'">'+formatParamValue(p.val)+(p.unit?' '+p.unit:'')+'</b></label><div class="param-input-row"><input type="range" min="'+rangeMin+'" max="'+rangeMax+'" step="'+rangeStep+'" value="'+p.val+'" data-key="'+p.key+'" data-base-min="'+p.min+'" data-base-max="'+p.max+'" data-slider-step="'+rangeStep+'" data-initial-min="'+rangeMin+'" data-initial-max="'+rangeMax+'" aria-label="'+p.label+' — ползунок"><input type="number" step="any"'+minAttr+' value="'+p.val+'" data-key="'+p.key+'" inputmode="decimal" aria-label="'+p.label+' — ввод значения"></div></div>';}).join('');if(id==='pressureSolid'){ $('#params').querySelectorAll('.param').forEach(el=>{const k=el.querySelector('[data-key]')?.dataset.key;el.hidden=k?!['fp','sp'].includes(k):false;});$('#params').insertAdjacentHTML('beforeend','<div class="param mode-switch"><label><span>Опыт</span></label><div class="mode-switch-row"><button type="button" data-pressure-mode="solid" class="active">Твёрдое тело</button><button type="button" data-pressure-mode="liquid">Жидкость</button></div></div>');}if(id==='heatTransfer'){const sim=$('.sim');sim.querySelector('.heat-mode-dock')?.remove();const dock=document.createElement('div');dock.className='heat-mode-dock';dock.innerHTML='<span class="heat-mode-title">СПОСОБ ТЕПЛОПЕРЕДАЧИ</span><div class="heat-mode-options"><button type="button" data-heat-mode="conductivity" class="active">Теплопроводность</button><button type="button" data-heat-mode="convection">Конвекция</button><button type="button" data-heat-mode="radiation">Излучение</button></div>';$('#labCanvas').insertAdjacentElement('afterend',dock);}else $('.sim .heat-mode-dock')?.remove();if(id==='simpleMachines'){ $('#params').querySelectorAll('.param').forEach(el=>{const k=el.querySelector('[data-key]')?.dataset.key;el.hidden=k?!['mSM','lSM','fSM'].includes(k):false;});$('#params').insertAdjacentHTML('beforeend','<div class="param mode-switch"><label><span>Механизм</span></label><div class="mode-switch-row"><button type="button" data-machine-mode="lever" class="active">Рычаг</button><button type="button" data-machine-mode="pulley">Блоки</button><button type="button" data-machine-mode="incline">Наклонная плоскость</button></div></div>');}if(id==='atomStructure'||id==='isotopes'){
 const elements=[["H","Водород",1],["He","Гелий",2],["Li","Литий",3],["Be","Бериллий",4],["B","Бор",5],["C","Углерод",6],["N","Азот",7],["O","Кислород",8],["F","Фтор",9],["Ne","Неон",10],["Na","Натрий",11],["Mg","Магний",12],["Al","Алюминий",13],["Si","Кремний",14],["P","Фосфор",15],["S","Сера",16],["Cl","Хлор",17],["Ar","Аргон",18],["K","Калий",19],["Ca","Кальций",20],["Sc","Скандий",21],["Ti","Титан",22],["V","Ванадий",23],["Cr","Хром",24],["Mn","Марганец",25],["Fe","Железо",26],["Co","Кобальт",27],["Ni","Никель",28],["Cu","Медь",29],["Zn","Цинк",30],["Ga","Галлий",31],["Ge","Германий",32],["As","Мышьяк",33],["Se","Селен",34],["Br","Бром",35],["Kr","Криптон",36],["Rb","Рубидий",37],["Sr","Стронций",38],["Y","Иттрий",39],["Zr","Цирконий",40],["Nb","Ниобий",41],["Mo","Молибден",42],["Tc","Технеций",43],["Ru","Рутений",44],["Rh","Родий",45],["Pd","Палладий",46],["Ag","Серебро",47],["Cd","Кадмий",48],["In","Индий",49],["Sn","Олово",50],["Sb","Сурьма",51],["Te","Теллур",52],["I","Йод",53],["Xe","Ксенон",54],["Cs","Цезий",55],["Ba","Барий",56],["La","Лантан",57],["Ce","Церий",58],["Pr","Празеодим",59],["Nd","Неодим",60],["Pm","Прометий",61],["Sm","Самарий",62],["Eu","Европий",63],["Gd","Гадолиний",64],["Tb","Тербий",65],["Dy","Диспрозий",66],["Ho","Гольмий",67],["Er","Эрбий",68],["Tm","Тулий",69],["Yb","Иттербий",70],["Lu","Лютеций",71],["Hf","Гафний",72],["Ta","Тантал",73],["W","Вольфрам",74],["Re","Рений",75],["Os","Осмий",76],["Ir","Иридий",77],["Pt","Платина",78],["Au","Золото",79],["Hg","Ртуть",80],["Tl","Таллий",81],["Pb","Свинец",82],["Bi","Висмут",83],["Po","Полоний",84],["At","Астат",85],["Rn","Радон",86],["Fr","Франций",87],["Ra","Радий",88],["Ac","Актиний",89],["Th","Торий",90],["Pa","Протактиний",91],["U","Уран",92],["Np","Нептуний",93],["Pu","Плутоний",94],["Am","Америций",95],["Cm","Кюрий",96],["Bk","Берклий",97],["Cf","Калифорний",98],["Es","Эйнштейний",99],["Fm","Фермий",100],["Md","Менделевий",101],["No","Нобелий",102],["Lr","Лоуренсий",103],["Rf","Резерфордий",104],["Db","Дубний",105],["Sg","Сиборгий",106],["Bh","Борий",107],["Hs","Хассий",108],["Mt","Мейтнерий",109],["Ds","Дармштадтий",110],["Rg","Рентгений",111],["Cn","Коперниций",112],["Nh","Нихоний",113],["Fl","Флеровий",114],["Mc","Московий",115],["Lv","Ливерморий",116],["Ts","Теннессин",117],["Og","Оганесон",118]];
 const wrap=document.createElement('div');wrap.className='param';wrap.innerHTML='<label><span>Химический элемент</span></label><select id="elementChoice" class="collision-select">'+elements.map(e=>'<option value="'+e[2]+'">'+e[0]+' — '+e[1]+' (Z = '+e[2]+')</option>').join('')+'</select>';$('#params').prepend(wrap);
 const sel=wrap.querySelector('select');sel.value=String(id==='atomStructure'?values.protons:values.zIso);
 sel.addEventListener('change',()=>{const z=Number(sel.value);if(id==='atomStructure'){values.protons=z;values.electrons=z;for(const key of ['protons','electrons']){const range=$('#params').querySelector('input[type="range"][data-key="'+key+'"]'),num=$('#params').querySelector('input[type="number"][data-key="'+key+'"]');if(range)range.value=z;if(num)num.value=z;const val=$('#val-'+key);if(val)val.textContent=z;}}else{values.zIso=z;const range=$('#params').querySelector('input[type="range"][data-key="zIso"]'),num=$('#params').querySelector('input[type="number"][data-key="zIso"]');if(range)range.value=z;if(num)num.value=z;const val=$('#val-zIso');if(val)val.textContent=z;}drawAndUpdate();});
}
if(id==='soundMedium'){
 const wrap=document.createElement('div');wrap.className='param';
 wrap.innerHTML='<label><span>Среда распространения</span></label><select id="soundMediumChoice" class="collision-select"><option value="air">Воздух · 343 м/с</option><option value="water">Вода · 1480 м/с</option><option value="steel">Сталь · 5960 м/с</option></select>';
 $('#params').prepend(wrap);
 const sel=wrap.querySelector('select'),speeds={air:343,water:1480,steel:5960};
 const sync=()=>{const speed=speeds[sel.value];values.mediumSound=sel.value;values.vSound=speed;const range=$('#params').querySelector('input[type="range"][data-key="vSound"]'),num=$('#params').querySelector('input[type="number"][data-key="vSound"]');if(range)range.value=speed;if(num)num.value=speed;const val=$('#val-vSound');if(val)val.textContent=speed;drawAndUpdate();};
 sel.value='air';sync();sel.addEventListener('change',sync);
}
if(id==='opticalDevices'){
 const wrap=document.createElement('div');wrap.className='param';wrap.innerHTML='<label><span>Оптический прибор</span></label><select id="opticalDeviceChoice" class="collision-select"><option value="magnifier">Лупа</option><option value="microscope">Микроскоп</option><option value="telescope">Телескоп</option><option value="camera">Фотоаппарат</option></select>';$('#params').prepend(wrap);
 wrap.querySelector('select').addEventListener('change',()=>{values.opticalDevice=wrap.querySelector('select').value;drawAndUpdate();});
 values.opticalDevice='magnifier';
}
if(id==='circuitBuilder'){circuitBuilderState={parts:[],switchOpen:false,nextId:1};$('#params').insertAdjacentHTML('beforeend',circuitBuilderControls());circuitRenderParts();}if(id==='collision'){const box=document.createElement('div');box.className='param';box.innerHTML='<label><span>Тип столкновения</span></label><select id="collisionMode" class="collision-select"><option value="elastic">Упругое</option><option value="inelastic">Абсолютно неупругое</option></select>';$('#params').appendChild(box);collisionMode='elastic';}if(id==='staticsLever'){const box=document.createElement('div');box.className='param';box.innerHTML='<label><span>Род рычага</span></label><select id="leverTypeSelect" class="collision-select"><option value="first">Первого рода</option><option value="second">Второго рода</option></select>';$('#params').appendChild(box);const sel=box.querySelector('select');sel.value=leverType;const initialFirst=leverType==='first';$('#labTitle').textContent='Рычаги';$('#labDesc').textContent=initialFirst?'Опора находится между двумя грузами. Измени плечи и массу левого груза; масса правого груза автоматически подбирается для равновесия.':'Опора находится на краю, груз — между опорой и точкой приложения усилия. Усилие направлено вверх.';$('#formula').textContent=initialFirst?'P₁·l₁ = P₂·l₂ · ΣM = 0':'P·l₁ = F·l₂ · ΣM = 0';$('#explain').textContent=initialFirst?'У рычага первого рода точка опоры расположена между двумя грузами. Силы тяжести обоих грузов направлены вниз, но приложены по разные стороны опоры, поэтому моменты противоположны.':'У рычага второго рода точка опоры находится на одном конце, груз — между опорой и усилием. Вес груза направлен вниз, сила усилия — вверх.';sel.addEventListener('change',()=>{leverType=sel.value;const first=leverType==='first';$('#labTitle').textContent='Рычаги';$('#labDesc').textContent=first?'Опора находится между двумя грузами. Измени плечи и массу левого груза; масса правого груза автоматически подбирается для равновесия.':'Опора находится на краю, груз — между опорой и точкой приложения усилия. Усилие направлено вверх.';$('#formula').textContent=first?'P₁·l₁ = P₂·l₂ · ΣM = 0':'P·l₁ = F·l₂ · ΣM = 0';$('#explain').textContent=first?'У рычага первого рода точка опоры расположена между двумя грузами. Силы тяжести обоих грузов направлены вниз, но приложены по разные стороны опоры, поэтому моменты противоположны.':'У рычага второго рода точка опоры находится на одном конце, груз — между опорой и усилием. Вес груза направлен вниз, сила усилия — вверх.';dynamics3D.model=null;drawAndUpdate();});}$('#modal').classList.remove('hidden');$('#trailToggle').classList.toggle('hidden',!['uniform','motion','freefall','circular','projectile'].includes(active));fitCanvas();draw();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);}
function close(){cancelAnimationFrame(raf);active=null;$('#modal').classList.add('hidden');}
function fitCanvas(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);const gr=graphCanvas.getBoundingClientRect();graphCanvas.width=Math.max(1,Math.round(gr.width*dpr));graphCanvas.height=Math.max(1,Math.round(gr.height*dpr));graphCtx.setTransform(dpr,0,0,dpr,0,0);}
function loop(now){if(!active)return;const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(!paused){elapsed+=dt;if(active==='friction'){const m=values.mf,fr=values.mu*m*10,F=values.pull;if(frictionVel<=1e-8&&F<=fr){frictionVel=0;}else{const acc=(F-fr)/m;frictionVel=Math.max(0,frictionVel+acc*dt);}frictionPos+=frictionVel*dt;if(frictionPos>105){frictionPos=0;frictionVel=0;}}if(active==='newton'){const net=values.f1+values.f2+values.f5-values.f3-values.fres-values.f6;newtonVel+=(net/values.massN)*dt;newtonPos+=newtonVel*dt;if(Math.abs(newtonPos)>120){newtonPos=0;newtonVel=0;}}}drawAndUpdate();raf=requestAnimationFrame(loop);}
function draw(){if(!active)return;const w=canvas.clientWidth,h=canvas.clientHeight;const threeModels=['spring','friction','buoyancy','incline','newton','energy','energyPend','energyFall','collision','impulse','staticsForces','staticsLever','staticsBeam','oscPend','oscSpring','oscHarm','oscDamped','oscRes'];
 const kinModels=['uniform','motion','freefall','circular','projectile'];const kinLayer=document.getElementById('kinematics3DCanvas');if(kinLayer)kinLayer.style.visibility=kinModels.includes(active)?'visible':'hidden';const opticsModels=['reflection','optics','lens','diverging','prism','mirrors'];const opticsLayer=document.getElementById('optics3DCanvas');if(opticsLayer)opticsLayer.style.visibility=opticsModels.includes(active)?'visible':'hidden';const layer=document.getElementById('dynamics3DCanvas');if(layer)layer.style.visibility=threeModels.includes(active)?'visible':'hidden';const sceneBg=getComputedStyle(document.documentElement).getPropertyValue('--scene-bg').trim()||'#fff4f8';[dynamics3D.scene,optics3D.scene].forEach(scene=>{if(scene){scene.background=new THREE.Color(sceneBg);if(scene.fog)scene.fog.color.set(sceneBg);}});canvas.style.background=(threeModels.includes(active)||opticsModels.includes(active)||kinModels.includes(active))?'transparent':'';ctx.clearRect(0,0,w,h);if(['spring','friction','buoyancy','incline','newton'].includes(active))drawDynamics(active,w,h);if(active.startsWith('statics'))drawStatics(w,h);if(['momentum','collision','impulse'].includes(active))drawConservation(w,h);if(['uniform','motion','freefall','circular','projectile'].includes(active)){const ready=renderKinematics3D();if(!ready){if(active==='uniform')drawUniform(w,h);else if(active==='motion')drawMotion(w,h);else if(active==='freefall')drawFreefall(w,h);else if(active==='circular')drawCircular(w,h);else drawProjectile(w,h);}drawKinematicsOverlay(w,h);}if(active.startsWith('osc'))drawOsc(w,h);if(['energy','energyPend','energyFall'].includes(active)){canvas.style.background='transparent';drawEnergy(w,h);}if(['ohm','series','parallel','power','heating'].includes(active))drawElectric(w,h);if(['electroCharges','electroField','electroVoltage','capacitor','magWire','magCoil','magAmpere','magLorentz','magCurrents','indFlux','indFaraday','indLenz','indTransformer'].includes(active))drawElectricConcept(w,h);if(['optics','reflection','lens','diverging','prism','mirrors'].includes(active))drawOptics(w,h);drawParameterReadout(w,h);drawComputedReadout(w,h);drawUnifiedPhysicsAnnotations(w,h);if(['uniform','motion','freefall','circular','projectile'].includes(active)){drawTrail();drawGraph();$('#graphCanvas').classList.remove('hidden');}else $('#graphCanvas').classList.add('hidden');$('#clock').textContent=elapsed.toFixed(2)+' с';$('#timeScrub').value=(elapsed%30).toFixed(2);$('#timeScrubValue').textContent=(elapsed%30).toFixed(2)+' с';}

function drawUnifiedVectorMark(x,y,dir,color){
 const angles={right:0,left:Math.PI,up:-Math.PI/2,down:Math.PI/2,inward:Math.PI*.78,outward:-Math.PI*.22,forward:-Math.PI*.12,back:Math.PI*.88,field:Math.PI*.5};
 const a=angles[dir]??0,len=17,x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;
 ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-6*Math.cos(a-.48),y2-6*Math.sin(a-.48));ctx.lineTo(x2-6*Math.cos(a+.48),y2-6*Math.sin(a+.48));ctx.closePath();ctx.fill();ctx.restore();
}
function drawUnifiedPhysicsAnnotations(w,h){
 if(!active||!catalog[active])return;
 const A=(label,dir='right',color='accent')=>({label,dir,color});
 const sets={
  uniform:[A('v →'),A('s = vt','right','gold'),A('a = 0','right','muted')],
  motion:[A('v →'),A('a →','right','gold'),A('s(t)','right','muted')],
  freefall:[A('g ↓','down','gold'),A('v ↓','down'),A('h₀','up','muted')],
  circular:[A('v ⟂ R','forward'),A('R → O','inward','gold'),A('aₙ → O','inward','blue'),A('ω ↻','right','muted')],
  projectile:[A('vₓ →'),A('vᵧ ↓','down','blue'),A('g ↓','down','gold'),A('θ','up','muted')],
  spring:[A('Fупр ←','left','gold'),A('x →'),A('k','right','muted')],
  friction:[A('Fтяги →'),A('Fтр ←','left','gold'),A('a →','right','blue')],
  buoyancy:[A('FА ↑','up','blue'),A('mg ↓','down','gold'),A('g ↓','down','muted')],
  incline:[A('mg ↓','down','gold'),A('N ⟂','up','blue'),A('mg sin α ↘','down','accent')],
  newton:[A('ΣF →'),A('a →','right','blue'),A('N ↑','up','muted'),A('mg ↓','down','gold')],
  staticsForces:[A('T₁ ↗','up','blue'),A('T₂ ↖','up','accent'),A('mg ↓','down','gold')],
  staticsLever:[A('P₁ ↓','down','gold'),A('F₂ ↑','up','blue'),A('M = Fl','right','accent')],
  staticsBeam:[A('Rₐ ↑','up','blue'),A('Rᵦ ↑','up','accent'),A('mg ↓','down','gold')],
  energy:[A('v →'),A('mg ↓','down','gold'),A('Eₖ + Eₚ','right','blue')],
  energyPend:[A('v ↔'),A('mg ↓','down','gold'),A('E = const','right','blue')],
  energyFall:[A('v ↓','down'),A('mg ↓','down','gold'),A('Eₖ ↗','up','blue')],
  oscPend:[A('v ↔'),A('Fвозв →','right','blue'),A('θ₀','up','gold')],
  oscSpring:[A('x ↕','up'),A('Fупр ↕','down','blue'),A('a ↕','up','gold')],
  oscHarm:[A('x(t) ↕','up'),A('v(t) ↔'),A('a(t) ↕','down','gold')],
  oscDamped:[A('A(t) ↓','down','gold'),A('v ↔'),A('β','right','muted')],
  oscRes:[A('F₀ ↕','up','accent'),A('ω ↻'),A('A max','up','gold')],
  oscWave:[A('v →'),A('y ↕','up','blue'),A('λ ↔','right','gold')],
  oscStanding:[A('узлы •'),A('пучности ↕','up','blue'),A('λₙ ↔','right','gold')],
  oscSound:[A('v →'),A('ξ ↔','right','blue'),A('λ ↔','right','gold')],
  collision:[A('v₁ →'),A('v₂ ←','left','blue'),A('p = const','right','gold')],
  impulse:[A('F →'),A('J = FΔt','right','gold'),A('Δp →','right','blue')],
  ohm:[A('I →'),A('U →','right','gold'),A('R','right','muted')],
  series:[A('I →'),A('U₁ + U₂','right','gold'),A('RΣ','right','muted')],
  parallel:[A('I →'),A('I₁ + I₂','right','blue'),A('U = const','right','gold')],
  power:[A('I →'),A('P = UI','right','gold'),A('Q = I²Rt','right','blue')],
  heating:[A('I →'),A('Q ↑','up','gold'),A('R','right','muted')],
  electroCharges:[A('Fₑ ↔'),A('E →','right','blue'),A('r ↔','right','gold')],
  electroField:[A('E →'),A('Fₑ →','right','accent'),A('q','right','gold')],
  electroVoltage:[A('E ↓','down','blue'),A('U ↔','right','gold'),A('d ↔','right','muted')],
  capacitor:[A('E ↓','down','blue'),A('q ↔','right','gold'),A('C','right','muted')],
  magWire:[A('I →'),A('B ⊙','field','blue'),A('r ↔','right','gold')],
  magCoil:[A('I ↻'),A('B →','right','blue'),A('N','right','gold')],
  magAmpere:[A('I →'),A('B ⊙','field','blue'),A('F ↔','right','gold')],
  magLorentz:[A('v →'),A('B ⊙','field','blue'),A('FЛ ⊙','field','gold')],
  magCurrents:[A('I₁ →'),A('I₂ →','right','blue'),A('F ↔','right','gold')],
  indFlux:[A('B ⊙','field','blue'),A('Φ ↗','up','gold'),A('Iинд ↻','right','accent')],
  indFaraday:[A('Φ ↗','up','blue'),A('εинд ↻','right','gold'),A('Δt','right','muted')],
  indLenz:[A('ΔΦ →'),A('Bинд ←','left','blue'),A('Iинд ↻','right','gold')],
  indTransformer:[A('I₁ ↻'),A('Φ →','right','blue'),A('U₂ ↔','right','gold')],
  reflection:[A('луч →'),A('N ⟂','up','blue'),A('α = β','right','gold')],
  optics:[A('луч →'),A('N ⟂','up','blue'),A('α / β','right','gold')],
  lens:[A('лучи →'),A('F₁ ↔','right','blue'),A('f ↔','right','gold')],
  diverging:[A('лучи ↗'),A('F виртуал.','left','blue'),A('f < 0','right','gold')],
  prism:[A('луч →'),A('δ ↘','down','gold'),A('спектр ↗','up','blue')],
  mirrors:[A('луч →'),A('N ⟂','up','blue'),A('α = β','right','gold')]
 };
 const fallback=()=>{const params=(catalog[active].params||[]).slice(0,3).map(p=>A(p.key+' · '+p.label.replace(/\s+/g,' '),'right','muted'));return params.length?params:[A(catalog[active].formula||'Физические величины','right','muted')];};

 const colors={accent:themeColor('--ui-accent-strong','#a94370'),blue:'#397fa2',gold:'#b47b27',muted:themeColor('--ui-muted','#885d70')};
 const drawSceneArrow=(p1,p2,label,color)=>{
  const d=kinematics3D;if(!window.THREE||!d.camera||!p1||!p2)return;
  const project=p=>{const q=p.clone().project(d.camera);return {x:(q.x+1)*w/2,y:(1-q.y)*h/2,z:q.z};};
  const a=project(p1),b=project(p2);if(a.z>1||b.z>1)return;
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<5)return;
  const ux=dx/len,uy=dy/len;
  ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2.6;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-8*ux+4*uy,b.y-8*uy-4*ux);ctx.lineTo(b.x-8*ux-4*uy,b.y-8*uy+4*ux);ctx.closePath();ctx.fill();
  ctx.font='700 11px Arial Narrow,Arial,sans-serif';ctx.fillText(label,b.x+5,b.y-6);ctx.restore();
 };
 if(['uniform','motion','freefall','circular','projectile'].includes(active)&&window.THREE&&kinematics3D.camera){
  const d=kinematics3D,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  if(active==='uniform'||active==='motion'){
   const p=d.car.getWorldPosition(V(0,0,0)).add(V(0,1.18,0));
   drawSceneArrow(p,p.clone().add(V(1.15,0,0)),'v',colors.accent);
   if(active==='motion')drawSceneArrow(p.clone().add(V(0,.18,0)),p.clone().add(V(.72,.18,0)),'a',colors.gold);
  }else if(active==='freefall'){
   const p=d.fallBall.getWorldPosition(V(0,0,0));
   drawSceneArrow(p,p.clone().add(V(0,-.78,0)),'g',colors.gold);
   drawSceneArrow(p.clone().add(V(.24,0,0)),p.clone().add(V(.24,-.55,0)),'v',colors.accent);
  }else if(active==='circular'){
   const p=d.satellite.getWorldPosition(V(0,0,0)),center=V(0,1.15,0),rad=p.clone().sub(center);
   drawSceneArrow(p,p.clone().add(rad.clone().normalize().multiplyScalar(-.72)),'R',colors.gold);
   const tangent=V(-rad.z,0,rad.x).normalize();
   drawSceneArrow(p.clone().add(V(0,.16,0)),p.clone().add(V(0,.16,0)).add(tangent.multiplyScalar(.7)),'v',colors.accent);
   drawSceneArrow(p.clone().add(V(0,-.16,0)),p.clone().add(V(0,-.16,0)).add(rad.clone().normalize().multiplyScalar(-.55)),'aₙ',colors.blue);
  }else if(active==='projectile'){
   const p=d.projectileBall.getWorldPosition(V(0,0,0)),angle=values.angle*Math.PI/180;
   const vel=V(Math.cos(angle),Math.sin(angle),0);
   drawSceneArrow(p,p.clone().add(vel.clone().multiplyScalar(.82)),'v',colors.accent);
   drawSceneArrow(p.clone().add(V(.08,0,0)),p.clone().add(V(.08,-.58,0)),'g',colors.gold);
  }
 }

 const shown=(sets[active]||fallback()).slice(0,4),pad=8,gap=5,boxH=58,y=h-boxH-7,x=8,totalW=w-16;

 ctx.save();ctx.fillStyle=themeColor('--scene-bg','#fff7fa');ctx.strokeStyle=themeColor('--scene-grid','#edcbd9');ctx.lineWidth=1;
 ctx.beginPath();ctx.roundRect(x,y,totalW,boxH,8);ctx.fill();ctx.stroke();
 ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.font='700 8px Arial Narrow,Arial,sans-serif';ctx.fillText('ВЕКТОРЫ И ОБОЗНАЧЕНИЯ',x+pad,y+12);
 const count=shown.length,cellW=(totalW-pad*2-gap*(count-1))/count;
 shown.forEach((item,i)=>{const cx=x+pad+i*(cellW+gap),cy=y+36,col=colors[item.color]||colors.accent;drawUnifiedVectorMark(cx+8,cy-3,item.dir,col);ctx.fillStyle=themeColor('--ui-ink','#54283b');ctx.font='600 9px Arial Narrow,Arial,sans-serif';let label=item.label;while(ctx.measureText(label).width>cellW-27&&label.length>4)label=label.slice(0,-2)+'…';ctx.fillText(label,cx+22,cy);});
 ctx.restore();
}

function drawParameterReadout(w,h){
 if(!active||!catalog[active]||!catalog[active].params.length)return;
 const items=catalog[active].params.map(p=>({label:p.label.replace(/\s+/g,' '),value:formatParamValue(values[p.key])+(p.unit?' '+p.unit:'')}));
 ctx.save();
 const pad=8,lineH=17,maxW=Math.min(Math.max(142,w*.38),230),x0=w-maxW-9;
 ctx.font='600 10px Arial Narrow,Arial,sans-serif';
 const rows=items.map(it=>({label:it.label,value:it.value}));
 const boxH=rows.length*lineH+27;
 ctx.fillStyle=themeColor('--scene-panel','rgba(255,250,253,.94)');ctx.strokeStyle=themeColor('--scene-grid','#edcbd9');ctx.lineWidth=1;
 ctx.beginPath();ctx.roundRect(x0,8,maxW,boxH,7);ctx.fill();ctx.stroke();
 ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.font='700 9px Arial Narrow,Arial,sans-serif';ctx.fillText('ПАРАМЕТРЫ ОПЫТА',x0+pad,22);
 rows.forEach((it,i)=>{
  const y=38+i*lineH;
  ctx.fillStyle=themeColor('--ui-muted','#885d70');ctx.font='500 9px Arial Narrow,Arial,sans-serif';
  let label=it.label;while(ctx.measureText(label).width>maxW*.57&&label.length>8)label=label.slice(0,-2)+'…';
  ctx.fillText(label,x0+pad,y);
  ctx.fillStyle=themeColor('--ui-ink','#54283b');ctx.font='700 10px Arial Narrow,Arial,sans-serif';
  ctx.textAlign='right';ctx.fillText(it.value,x0+maxW-pad,y);ctx.textAlign='left';
 });
 ctx.restore();
}
function drawComputedReadout(w,h){
 if(!active||!catalog[active])return;
 if(['uniform','motion','freefall','circular','projectile'].includes(active))return;
 const raw=$('#result')?.textContent?.trim();if(!raw)return;
 const parts=raw.split(' · ').filter(Boolean),maxW=Math.min(w*.49,310),pad=9,lineH=16;
 ctx.save();ctx.font='600 10px Arial Narrow,Arial,sans-serif';
 const lines=[];
 for(const part of parts){
  let rest=part;
  while(rest.length){
   let cut=rest.length;
   while(cut>8&&ctx.measureText(rest.slice(0,cut)).width>maxW-pad*2)cut--;
   if(cut<rest.length){const space=rest.lastIndexOf(' ',cut);if(space>5)cut=space;}
   lines.push(rest.slice(0,cut));rest=rest.slice(cut).trim();
  }
 }
 const shown=lines.slice(0,5),boxH=shown.length*lineH+28;
 ctx.fillStyle=themeColor('--scene-bg','#fff7fa');ctx.strokeStyle=themeColor('--scene-grid','#edcbd9');ctx.lineWidth=1;
 ctx.beginPath();ctx.roundRect(8,8,maxW,boxH,7);ctx.fill();ctx.stroke();
 ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.font='700 9px Arial Narrow,Arial,sans-serif';ctx.fillText('РЕЗУЛЬТАТЫ ОПЫТА',8+pad,22);
 ctx.fillStyle=themeColor('--ui-ink','#54283b');ctx.font='600 10px Arial Narrow,Arial,sans-serif';
 shown.forEach((line,i)=>ctx.fillText(line,8+pad,39+i*lineH));
 ctx.restore();
}
function themeColor(name,fallback){return getComputedStyle(document.documentElement).getPropertyValue(name).trim()||fallback;}
function grid(w,h){ctx.save();ctx.strokeStyle=themeColor('--scene-grid','#f1cbd9');ctx.lineWidth=1;for(let x=0;x<w;x+=28){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=28){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}ctx.restore();}
function text(t,x,y,size=13,color=themeColor('--scene-muted','#885d70'),bold=false){ctx.fillStyle=color;ctx.font=`${bold?'700':'500'} ${size}px Arial Narrow,Arial,sans-serif`;ctx.fillText(t,x,y)}


// Reusable mechanical-lab drawing primitives: shaded metal, rubber and instrument details.
function labMetal(x,y,w,h,r=5){
 ctx.save();const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#eef1ed');g.addColorStop(.42,'#aeb8b0');g.addColorStop(1,'#69766e');
 ctx.fillStyle=g;ctx.strokeStyle=themeColor('--scene-ink','#54283b');ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.72)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+r,y+2);ctx.lineTo(x+w-r,y+2);ctx.stroke();ctx.restore();
}
function labTrack(x1,x2,y){
 ctx.save();ctx.strokeStyle=themeColor('--scene-ink','#54283b');ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke();
 ctx.strokeStyle='#d9dfd9';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x1,y-3);ctx.lineTo(x2,y-3);ctx.stroke();
 ctx.strokeStyle='#a6afa7';ctx.lineWidth=1.2;for(let i=0;i<=20;i++){const x=x1+(x2-x1)*i/20;ctx.beginPath();ctx.moveTo(x,y+5);ctx.lineTo(x,y+ (i%5===0?15:10));ctx.stroke();}
 ctx.restore();
}
function labCart(cx,baseY,scale=1,body=themeColor('--ui-accent-strong','#a94370'),payload=true){
 const bw=58*scale,bh=29*scale,wr=8*scale,top=baseY-bh-2*wr;
 ctx.save();
 // axles and wheels
 ctx.strokeStyle='#46534d';ctx.lineWidth=3*scale;ctx.beginPath();ctx.moveTo(cx-bw*.29,baseY-wr);ctx.lineTo(cx+bw*.29,baseY-wr);ctx.stroke();
 for(const dx of [-bw*.29,bw*.29]){
  const g=ctx.createRadialGradient(cx+dx-2*scale,baseY-wr-2*scale,1,cx+dx,baseY-wr,wr);
  g.addColorStop(0,'#aab2ad');g.addColorStop(.35,'#424d48');g.addColorStop(1,'#202a26');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx+dx,baseY-wr,wr,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#cbd1cc';ctx.lineWidth=1.5*scale;ctx.beginPath();ctx.arc(cx+dx,baseY-wr,wr*.42,0,Math.PI*2);ctx.stroke();
 }
 const g=ctx.createLinearGradient(cx-bw/2,top,cx+bw/2,top+bh);g.addColorStop(0,'#f1e8ed');g.addColorStop(.22,body);g.addColorStop(1,themeColor('--ui-accent-strong','#a94370'));
 ctx.fillStyle=g;ctx.strokeStyle=themeColor('--ui-accent-strong','#a94370');ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(cx-bw/2,top,bw,bh,4*scale);ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.48)';ctx.fillRect(cx-bw/2+5*scale,top+4*scale,bw-10*scale,2*scale);
 if(payload){labMetal(cx-bw*.23,top-15*scale,bw*.46,15*scale,3*scale);ctx.fillStyle=themeColor('--scene-muted','#885d70');ctx.fillRect(cx-2*scale,top-18*scale,4*scale,4*scale);}
 ctx.restore();return {top,bottom:baseY};
}
function labSphere(x,y,r,color=themeColor('--ui-accent','#d96f9b')){
 ctx.save();const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r*1.1);g.addColorStop(0,'#fff');g.addColorStop(.22,color);g.addColorStop(1,'#39443e');
 ctx.fillStyle=g;ctx.strokeStyle=themeColor('--scene-ink','#54283b');ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
}


function kinBall(x,y,r,color='#e45f49'){
 ctx.save();const g=ctx.createRadialGradient(x-r*.38,y-r*.42,r*.04,x,y,r*1.1);g.addColorStop(0,'#ffffff');g.addColorStop(.12,color);g.addColorStop(.58,color);g.addColorStop(.84,'#6e5149');g.addColorStop(1,'#252b2a');ctx.fillStyle=g;ctx.strokeStyle='rgba(43,48,45,.8)';ctx.lineWidth=Math.max(1,r*.09);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(x-r*.34,y-r*.4,r*.2,r*.1,-.55,0,Math.PI*2);ctx.fill();
 ctx.restore();
}
function kinCar(x,y,scale=1){
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(scale,scale);
 // Contact shadow gives the car a clear grounded volume on the road.
 const shadow=ctx.createRadialGradient(0,-1,8,0,-1,79);
 shadow.addColorStop(0,'rgba(22,29,31,.34)');
 shadow.addColorStop(.68,'rgba(22,29,31,.17)');
 shadow.addColorStop(1,'rgba(22,29,31,0)');
 ctx.fillStyle=shadow;ctx.beginPath();ctx.ellipse(0,-1,82,13,0,0,Math.PI*2);ctx.fill();

 // Tires, sidewalls and machined alloy rims.
 for(const wx of [-47,47]){
  ctx.save();
  ctx.fillStyle='#14191b';ctx.beginPath();ctx.arc(wx,-15,15.2,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#3e484b';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(wx,-15,12.7,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='rgba(225,232,231,.16)';ctx.lineWidth=1;
  for(let k=0;k<24;k++){const a=k*Math.PI/12;ctx.beginPath();ctx.moveTo(wx+Math.cos(a)*13.2,-15+Math.sin(a)*13.2);ctx.lineTo(wx+Math.cos(a)*14.4,-15+Math.sin(a)*14.4);ctx.stroke();}
  const rim=ctx.createRadialGradient(wx-4,-20,1,wx,-15,10.8);
  rim.addColorStop(0,'#f1f3ef');rim.addColorStop(.3,'#aeb9b8');rim.addColorStop(.72,'#697779');rim.addColorStop(1,'#303a3d');
  ctx.fillStyle=rim;ctx.beginPath();ctx.arc(wx,-15,10.3,0,Math.PI*2);ctx.fill();
  for(let k=0;k<10;k++){const a=k*Math.PI/5;ctx.strokeStyle='#e3e8e5';ctx.lineWidth=1.65;ctx.beginPath();ctx.moveTo(wx+Math.cos(a)*2.1,-15+Math.sin(a)*2.1);ctx.lineTo(wx+Math.cos(a)*8.8,-15+Math.sin(a)*8.8);ctx.stroke();}
  ctx.fillStyle='#59676a';ctx.beginPath();ctx.arc(wx,-15,3.1,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d9dfdc';ctx.beginPath();ctx.arc(wx,-15,1.3,0,Math.PI*2);ctx.fill();
  ctx.restore();
 }

 // Lower chassis and sculpted body shell, with a separate dark underside.
 ctx.fillStyle='#222a2c';ctx.beginPath();ctx.moveTo(-73,-10);ctx.lineTo(72,-10);ctx.lineTo(68,-5);ctx.lineTo(-67,-5);ctx.closePath();ctx.fill();
 const accent=themeColor('--ui-accent-strong','#a94370');
 const paint=ctx.createLinearGradient(0,-59,0,-7);
 paint.addColorStop(0,'#fff0f3');paint.addColorStop(.10,themeColor('--ui-accent','#d96f9b'));
 paint.addColorStop(.28,accent);paint.addColorStop(.58,accent);
 paint.addColorStop(.78,themeColor('--ui-ink','#54283b'));paint.addColorStop(.91,'#343c42');paint.addColorStop(1,'#252c30');
 ctx.fillStyle=paint;ctx.strokeStyle='#31383d';ctx.lineWidth=1.8;
 ctx.beginPath();
 ctx.moveTo(-77,-17);
 ctx.quadraticCurveTo(-75,-28,-64,-31);
 ctx.lineTo(-48,-34);
 ctx.quadraticCurveTo(-38,-51,-20,-56);
 ctx.quadraticCurveTo(-10,-59,7,-59);
 ctx.lineTo(27,-57);
 ctx.quadraticCurveTo(43,-54,53,-39);
 ctx.lineTo(68,-34);
 ctx.quadraticCurveTo(77,-30,79,-20);
 ctx.lineTo(78,-12);
 ctx.quadraticCurveTo(75,-7,65,-7);
 ctx.lineTo(-66,-7);
 ctx.quadraticCurveTo(-77,-8,-78,-13);
 ctx.closePath();ctx.fill();ctx.stroke();

 // Wheel arches are cut visually into the body and edged with a subtle lip.
 for(const wx of [-47,47]){
  ctx.fillStyle='#252d30';ctx.beginPath();ctx.moveTo(wx-19,-8);
  ctx.quadraticCurveTo(wx-18,-34,wx,-35);ctx.quadraticCurveTo(wx+18,-34,wx+19,-8);
  ctx.lineTo(wx+13,-8);ctx.quadraticCurveTo(wx+12,-27,wx,-28);ctx.quadraticCurveTo(wx-13,-27,wx-13,-8);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,230,235,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(wx,-13,17,Math.PI,Math.PI*2);ctx.stroke();
 }

 // Roof and windows: individually shaped panes, seals and reflected sky.
 const roof=ctx.createLinearGradient(0,-60,0,-33);roof.addColorStop(0,'#3c4a52');roof.addColorStop(.45,'#202e35');roof.addColorStop(1,'#111d24');
 ctx.fillStyle=roof;ctx.strokeStyle='#202b30';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.moveTo(-45,-34);ctx.lineTo(-34,-50);ctx.quadraticCurveTo(-26,-58,-13,-58);
 ctx.lineTo(8,-58);ctx.quadraticCurveTo(29,-57,41,-38);ctx.lineTo(47,-33);ctx.lineTo(-49,-33);ctx.closePath();ctx.fill();ctx.stroke();
 const glass=ctx.createLinearGradient(0,-57,0,-34);glass.addColorStop(0,'#d7e9ed');glass.addColorStop(.22,'#91b6c1');glass.addColorStop(.7,'#527783');glass.addColorStop(1,'#263f4a');
 ctx.fillStyle=glass;ctx.beginPath();ctx.moveTo(-39,-36);ctx.lineTo(-31,-49);ctx.quadraticCurveTo(-24,-55,-13,-55);ctx.lineTo(-4,-55);ctx.lineTo(-4,-36);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(0,-55);ctx.lineTo(8,-55);ctx.quadraticCurveTo(27,-54,37,-38);ctx.lineTo(39,-36);ctx.lineTo(0,-36);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(240,250,250,.72)';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(-29,-51);ctx.quadraticCurveTo(-16,-57,-6,-56);ctx.stroke();
 ctx.strokeStyle='rgba(15,26,31,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-2,-56);ctx.lineTo(-2,-9);ctx.stroke();
 ctx.strokeStyle='rgba(238,244,241,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-42,-33);ctx.lineTo(44,-33);ctx.stroke();

 // Doors, window trim, handles, mirror and lower character line.
 ctx.strokeStyle='rgba(36,43,47,.78)';ctx.lineWidth=1.35;ctx.beginPath();
 ctx.moveTo(-4,-33);ctx.lineTo(-7,-9);ctx.moveTo(35,-33);ctx.lineTo(40,-9);
 ctx.moveTo(-39,-30);ctx.quadraticCurveTo(-25,-27,-9,-28);ctx.moveTo(5,-28);ctx.quadraticCurveTo(23,-27,40,-30);ctx.stroke();
 ctx.strokeStyle='rgba(255,229,234,.62)';ctx.lineWidth=1.1;ctx.beginPath();
 ctx.moveTo(-67,-27);ctx.quadraticCurveTo(-20,-38,30,-32);ctx.quadraticCurveTo(57,-29,72,-24);ctx.stroke();
 ctx.fillStyle='#dfe6e4';ctx.beginPath();ctx.roundRect(15,-31,10,2.4,1);ctx.fill();
 ctx.fillStyle='#17242a';ctx.beginPath();ctx.ellipse(-42,-38,6,3,-.15,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#8faeb8';ctx.beginPath();ctx.ellipse(-42,-38,3.7,1.5,-.15,0,Math.PI*2);ctx.fill();
 // Front lamp, grille, bumper and rear lamp make the direction unmistakable.
 const lamp=ctx.createLinearGradient(0,-27,0,-17);lamp.addColorStop(0,'#fffef0');lamp.addColorStop(1,'#d4e4e6');
 ctx.fillStyle=lamp;ctx.beginPath();ctx.moveTo(67,-28);ctx.quadraticCurveTo(77,-27,78,-21);ctx.lineTo(69,-19);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#aabec0';ctx.lineWidth=1;ctx.stroke();
 ctx.fillStyle='#a33f49';ctx.beginPath();ctx.roundRect(-76,-25,4,8,1);ctx.fill();
 ctx.fillStyle='#202a2d';ctx.beginPath();ctx.roundRect(73,-17,6,7,2);ctx.fill();
 ctx.strokeStyle='#c8d0ce';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(72,-9);ctx.lineTo(77,-9);ctx.stroke();
 ctx.fillStyle='#313c40';ctx.beginPath();ctx.roundRect(52,-18,12,7,2);ctx.fill();
 ctx.strokeStyle='rgba(236,243,239,.65)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(54,-16);ctx.lineTo(62,-16);ctx.stroke();

 // Soft reflections on the bonnet and door, plus a clean rocker panel.
 ctx.strokeStyle='rgba(255,244,246,.48)';ctx.lineWidth=1.6;ctx.beginPath();
 ctx.moveTo(-68,-29);ctx.quadraticCurveTo(-47,-36,-29,-35);ctx.moveTo(47,-32);ctx.quadraticCurveTo(64,-30,72,-25);ctx.stroke();
 ctx.fillStyle='rgba(20,27,30,.72)';ctx.fillRect(-28,-8,58,2);
 ctx.strokeStyle='rgba(220,230,227,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-31,-7);ctx.lineTo(30,-7);ctx.stroke();
 ctx.restore();
}
function kinBoat(x,y,scale=1){
 ctx.save();ctx.fillStyle='rgba(30,55,65,.14)';ctx.beginPath();ctx.ellipse(x,y+9*scale,47*scale,6*scale,0,0,Math.PI*2);ctx.fill();
 const hull=ctx.createLinearGradient(x,y-2*scale,x,y+18*scale);hull.addColorStop(0,'#dce4df');hull.addColorStop(.35,'#526e72');hull.addColorStop(1,'#263f49');ctx.fillStyle=hull;ctx.strokeStyle='#314b50';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-48*scale,y);ctx.lineTo(x+48*scale,y);ctx.lineTo(x+31*scale,y+17*scale);ctx.quadraticCurveTo(x,y+23*scale,x-31*scale,y+17*scale);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#e7e8d9';ctx.beginPath();ctx.moveTo(x-4*scale,y-2*scale);ctx.lineTo(x-4*scale,y-43*scale);ctx.lineTo(x+24*scale,y-2*scale);ctx.closePath();ctx.fill();ctx.strokeStyle='#8c9990';ctx.stroke();
 ctx.strokeStyle='#e6ece8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-4*scale,y-45*scale);ctx.lineTo(x-4*scale,y+1*scale);ctx.stroke();ctx.restore();
}
function kinSatellite(x,y,scale=1,rotation=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation);
 // Solar arrays with individual photovoltaic cells and metal frames.
 for(const side of [-1,1]){
  const bx=side<0?-53:25,by=-13,bw=28,bh=26;
  ctx.fillStyle='#173e60';ctx.fillRect(bx,by,bw,bh);ctx.strokeStyle='#9bb4c2';ctx.lineWidth=1.2;ctx.strokeRect(bx,by,bw,bh);
  ctx.strokeStyle='rgba(177,218,235,.75)';ctx.lineWidth=.7;
  for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(bx+i*bw/4,by+1);ctx.lineTo(bx+i*bw/4,by+bh-1);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(bx+1,by+bh/2);ctx.lineTo(bx+bw-1,by+bh/2);ctx.stroke();
  ctx.fillStyle='rgba(108,167,196,.28)';ctx.fillRect(bx+2,by+2,bw-4,4);
  ctx.strokeStyle='#a7b3b0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(side<0?-25:13,0);ctx.lineTo(side<0?-53:25,0);ctx.stroke();
 }
 // Main bus, thermal blanket and instrument housing.
 const casing=ctx.createLinearGradient(-12,-13,13,14);casing.addColorStop(0,'#f3d89a');casing.addColorStop(.42,'#b68c50');casing.addColorStop(1,'#66513b');
 ctx.fillStyle=casing;ctx.strokeStyle='#544b3d';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(-13,-12,26,24,4);ctx.fill();ctx.stroke();
 ctx.fillStyle='#303c43';ctx.fillRect(-7,-8,14,9);ctx.strokeStyle='#d5c18e';ctx.strokeRect(-7,-8,14,9);
 ctx.fillStyle='#d8c18c';ctx.beginPath();ctx.arc(0,4,4,0,Math.PI*2);ctx.fill();
 // High-gain dish and antenna.
 ctx.strokeStyle='#aeb8b2';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(0,-22);ctx.stroke();
 ctx.fillStyle='#d8dfe0';ctx.beginPath();ctx.ellipse(0,-23,7,3,-.15,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#75868a';ctx.stroke();
 ctx.strokeStyle='#aeb8b2';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(12,5);ctx.lineTo(21,12);ctx.lineTo(26,12);ctx.stroke();
 ctx.restore();
}
function kinEarth(x,y,r){
 ctx.save();
 const ocean=ctx.createRadialGradient(x-r*.38,y-r*.42,r*.04,x,y,r*1.08);ocean.addColorStop(0,'#b9e4e9');ocean.addColorStop(.38,'#4e9db5');ocean.addColorStop(.78,'#246383');ocean.addColorStop(1,'#102e50');
 ctx.fillStyle=ocean;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
 // Continents, coast shading and polar ice.
 ctx.fillStyle='#789b70';ctx.strokeStyle='#547d65';ctx.lineWidth=Math.max(1,r*.025);
 ctx.beginPath();ctx.moveTo(x-r*.72,y-r*.18);ctx.quadraticCurveTo(x-r*.55,y-r*.56,x-r*.18,y-r*.48);ctx.quadraticCurveTo(x-r*.04,y-r*.36,x-r*.18,y-r*.18);ctx.quadraticCurveTo(x-r*.28,y-r*.02,x-r*.38,y+r*.08);ctx.quadraticCurveTo(x-r*.52,y+r*.02,x-r*.72,y-r*.18);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(x-r*.19,y-r*.04);ctx.quadraticCurveTo(x+r*.02,y-r*.13,x+r*.13,y+r*.04);ctx.quadraticCurveTo(x+r*.12,y+r*.28,x-r*.02,y+r*.54);ctx.quadraticCurveTo(x-r*.15,y+r*.43,x-r*.22,y+r*.19);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(x+r*.16,y-r*.43);ctx.quadraticCurveTo(x+r*.48,y-r*.55,x+r*.67,y-r*.25);ctx.quadraticCurveTo(x+r*.53,y-r*.06,x+r*.35,y-r*.1);ctx.quadraticCurveTo(x+r*.22,y-r*.22,x+r*.16,y-r*.43);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(x+r*.28,y+r*.12);ctx.quadraticCurveTo(x+r*.58,y+r*.04,x+r*.69,y+r*.28);ctx.quadraticCurveTo(x+r*.48,y+r*.48,x+r*.29,y+r*.34);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(238,247,239,.72)';ctx.beginPath();ctx.ellipse(x-r*.12,y-r*.82,r*.36,r*.12,-.08,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(x+r*.15,y+r*.83,r*.28,r*.09,.05,0,Math.PI*2);ctx.fill();
 // Thin cloud bands.
 ctx.strokeStyle='rgba(245,250,247,.35)';ctx.lineWidth=Math.max(1,r*.055);for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x-r*.08+i*r*.16,y-r*.12+i*r*.22,r*.76,r*.12,-.35+i*.2,.2,2.6);ctx.stroke();}
 ctx.restore();
 ctx.strokeStyle='rgba(159,222,235,.8)';ctx.lineWidth=Math.max(1.5,r*.045);ctx.beginPath();ctx.arc(x,y,r+1,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle='rgba(222,245,249,.32)';ctx.lineWidth=Math.max(1,r*.09);ctx.beginPath();ctx.arc(x,y,r*.94,Math.PI*1.08,Math.PI*1.72);ctx.stroke();ctx.restore();
}

function kinRoad(w,h,left,right,roadY,withScale=false){
 ctx.fillStyle='#dce4dc';ctx.fillRect(0,roadY-43,w,h-roadY+43);
 // distant verge and road shoulders
 ctx.fillStyle='#9ca99b';ctx.fillRect(left,roadY-23,right-left,46);
 ctx.fillStyle='#777f7b';ctx.fillRect(left,roadY-19,right-left,38);
 ctx.fillStyle='#c6c8bd';ctx.fillRect(left,roadY-19,right-left,3);ctx.fillRect(left,roadY+16,right-left,3);
 ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2.2;ctx.setLineDash([17,14]);ctx.beginPath();ctx.moveTo(left,roadY);ctx.lineTo(right,roadY);ctx.stroke();ctx.setLineDash([]);
 for(let i=0;i<=10;i++){const xx=left+(right-left)*i/10;ctx.fillStyle='#e7e5d8';ctx.fillRect(xx-1,roadY+24,2,5);if(withScale)text((i*5)+' м',xx-9,roadY+43,9);}
 // small roadside reflectors
 for(let i=0;i<=8;i++){const xx=left+(right-left)*i/8;ctx.fillStyle='#f0eee3';ctx.beginPath();ctx.arc(xx,roadY-28,2.2,0,Math.PI*2);ctx.fill();}
}

let kinematics3D={renderer:null,scene:null,camera:null,car:null,wheels:[],model:'',fallRig:null,orbitRig:null,projectileRig:null};
function setupKinematics3D(){
 if(!window.THREE)return;const sim=document.querySelector('.sim');if(!sim)return;
 let layer=document.getElementById('kinematics3DCanvas');
 if(!layer){layer=document.createElement('canvas');layer.id='kinematics3DCanvas';layer.setAttribute('aria-hidden','true');sim.insertBefore(layer,canvas);}
 sim.style.position='relative';layer.style.position='absolute';layer.style.left='0';layer.style.top=(sim.querySelector('.sim-head')?.offsetHeight||44)+'px';layer.style.width='100%';layer.style.height=canvas.clientHeight+'px';layer.style.zIndex='0';layer.style.pointerEvents='none';
 canvas.style.position='relative';canvas.style.zIndex='1';canvas.style.background='transparent';
 if(!kinematics3D.renderer){try{kinematics3D.renderer=new THREE.WebGLRenderer({canvas:layer,antialias:true,alpha:true});kinematics3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));kinematics3D.renderer.shadowMap.enabled=true;kinematics3D.renderer.shadowMap.type=THREE.PCFSoftShadowMap;kinematics3D.renderer.outputEncoding=THREE.sRGBEncoding;kinematics3D.renderer.toneMapping=THREE.ACESFilmicToneMapping;}catch(e){return;}}
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,80);camera.position.set(4.5,2.9,8.9);camera.lookAt(0,.95,0);
 scene.add(new THREE.HemisphereLight(0xeaf3ff,0x53515a,2));const key=new THREE.DirectionalLight(0xfff5e8,3.3);key.position.set(-3.8,7,5);key.castShadow=true;key.shadow.mapSize.set(1536,1536);scene.add(key);const fill=new THREE.DirectionalLight(0xc9e4ff,1.35);fill.position.set(4,3,-5);scene.add(fill);
 const make=(geo,mat,parent)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;(parent||car).add(m);return m;};
 const brass=new THREE.MeshStandardMaterial({color:'#c79a52',metalness:.82,roughness:.24}),paint=new THREE.MeshPhysicalMaterial({color:themeColor('--ui-accent-strong','#a94370'),metalness:.68,roughness:.22,clearcoat:1,clearcoatRoughness:.12}),dark=new THREE.MeshStandardMaterial({color:'#20242a',metalness:.25,roughness:.52}),rubber=new THREE.MeshStandardMaterial({color:'#17191d',roughness:.9}),alloy=new THREE.MeshStandardMaterial({color:'#b8c2ca',metalness:.94,roughness:.2}),glass=new THREE.MeshPhysicalMaterial({color:'#8fc5d8',metalness:.12,roughness:.1,transparent:true,opacity:.58,clearcoat:1,side:THREE.DoubleSide}),chrome=new THREE.MeshStandardMaterial({color:'#d7dce0',metalness:.95,roughness:.16}),lamp=new THREE.MeshStandardMaterial({color:'#fff1c8',emissive:'#ffe4a3',emissiveIntensity:.75}),tail=new THREE.MeshStandardMaterial({color:'#a92e3b',emissive:'#8b1724',emissiveIntensity:.35});
 const car=new THREE.Group();scene.add(car);
 const shell=new THREE.Shape();shell.moveTo(-1.72,.55);shell.lineTo(-1.62,.82);shell.quadraticCurveTo(-1.5,.98,-1.15,1.02);shell.lineTo(-.92,1.23);shell.quadraticCurveTo(-.72,1.38,-.35,1.39);shell.lineTo(.65,1.36);shell.quadraticCurveTo(1.02,1.31,1.22,1.08);shell.lineTo(1.62,.96);shell.lineTo(1.76,.78);shell.lineTo(1.72,.55);shell.lineTo(1.36,.55);shell.absarc(.98,.55,.39,0,Math.PI,true);shell.lineTo(-.60,.55);shell.absarc(-.98,.55,.39,0,Math.PI,true);shell.lineTo(-1.72,.55);
 const body=make(new THREE.ExtrudeGeometry(shell,{depth:1.36,bevelEnabled:true,bevelSegments:4,bevelSize:.055,bevelThickness:.045}),paint);body.position.z=-.68;
 // Glass is made from separate thin window panes, not a solid transparent cabin block.
 const sidePane=(points,z)=>{const sh=new THREE.Shape();sh.moveTo(points[0][0],points[0][1]);for(let k=1;k<points.length;k++)sh.lineTo(points[k][0],points[k][1]);sh.closePath();const pane=make(new THREE.ShapeGeometry(sh),glass);pane.position.z=z;};
 for(const z of [-.607,.607]){
  sidePane([[-.78,1.105],[-.58,1.292],[-.31,1.302],[-.31,1.12]],z);
  sidePane([[-.22,1.12],[-.22,1.302],[.48,1.292],[.78,1.115]],z);
 }
 const windshieldGeo=new THREE.BufferGeometry();windshieldGeo.setAttribute('position',new THREE.Float32BufferAttribute([.78,1.105,-.57,.78,1.105,.57,.53,1.305,.48,.53,1.305,-.48],3));windshieldGeo.setIndex([0,1,2,0,2,3]);windshieldGeo.computeVertexNormals();make(windshieldGeo,glass);
 const rearGeo=new THREE.BufferGeometry();rearGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.80,1.105,.55,-.80,1.105,-.55,-.58,1.30,-.46,-.58,1.30,.46],3));rearGeo.setIndex([0,1,2,0,2,3]);rearGeo.computeVertexNormals();make(rearGeo,glass);
 const roof=make(new THREE.BoxGeometry(1.05,.07,1.2),paint);roof.position.set(.03,1.37,0);
 for(const z of [-.61,.61]){const p=make(new THREE.CylinderGeometry(.035,.045,.4,12),chrome);p.position.set(-.56,1.19,z);const p2=make(new THREE.CylinderGeometry(.035,.045,.38,12),chrome);p2.position.set(.77,1.18,z);const belt=make(new THREE.BoxGeometry(2.42,.025,.025),chrome);belt.position.set(-.02,1.015,z);const seam=make(new THREE.BoxGeometry(.018,.42,.018),dark);seam.position.set(.27,.83,z);const handle=make(new THREE.BoxGeometry(.20,.035,.035),chrome);handle.position.set(.48,.98,z);const mirror=make(new THREE.BoxGeometry(.20,.12,.17),paint);mirror.position.set(-.84,1.08,z*1.1);}
 const fb=make(new THREE.BoxGeometry(.16,.19,1.42),chrome);fb.position.set(1.70,.62,0);const rb=make(new THREE.BoxGeometry(.15,.17,1.42),chrome);rb.position.set(-1.68,.62,0);const grille=make(new THREE.BoxGeometry(.025,.20,.54),dark);grille.position.set(1.79,.79,0);
 for(const z of [-.47,.47]){const h=make(new THREE.BoxGeometry(.055,.13,.28),lamp);h.position.set(1.78,.86,z);const t=make(new THREE.BoxGeometry(.06,.16,.25),tail);t.position.set(-1.73,.84,z);}
 const wheels=[];for(const x of [-.98,.98])for(const z of [-.72,.72]){const wheel=new THREE.Group();wheel.position.set(x,.55,z);car.add(wheel);const tire=make(new THREE.CylinderGeometry(.385,.385,.22,48),rubber,wheel);tire.rotation.x=Math.PI/2;const rim=make(new THREE.CylinderGeometry(.255,.255,.235,48),alloy,wheel);rim.rotation.x=Math.PI/2;const hub=make(new THREE.CylinderGeometry(.075,.075,.25,32),chrome,wheel);hub.rotation.x=Math.PI/2;for(let n=0;n<10;n++){const spoke=make(new THREE.BoxGeometry(.045,.31,.035),chrome,wheel);spoke.rotation.z=n*Math.PI/5;}const ring=make(new THREE.TorusGeometry(.205,.018,8,48),chrome,wheel);ring.position.z=.125;wheels.push(wheel);}
 for(const z of [-.69,.69]){const skirt=make(new THREE.BoxGeometry(1.15,.09,.08),dark);skirt.position.set(0,.52,z);}
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#77817d',roughness:.92}));floor.rotation.x=-Math.PI/2;floor.position.y=.12;floor.receiveShadow=true;scene.add(floor);const roadGroup=new THREE.Group();scene.add(roadGroup);const road=new THREE.Mesh(new THREE.PlaneGeometry(200,3.2),new THREE.MeshStandardMaterial({color:'#454b50',roughness:.94}));road.rotation.x=-Math.PI/2;road.position.y=.125;roadGroup.add(road);const stripeMat=new THREE.MeshBasicMaterial({color:'#f1e8c9'});for(let x=-30;x<30;x+=2.2){const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.05,.012,.055),stripeMat);stripe.position.set(x,.14,0);roadGroup.add(stripe);}
 
// Additional solid 3D rigs for the remaining kinematics experiments.
 const fallRig=new THREE.Group();scene.add(fallRig);
 const towerMat=new THREE.MeshStandardMaterial({color:'#aab4b7',metalness:.72,roughness:.3});
 const platform=make(new THREE.BoxGeometry(1.35,.16,1.1),alloy,fallRig);platform.position.set(0,4.1,0);
 const column=make(new THREE.BoxGeometry(.10,4.0,.10),towerMat,fallRig);column.position.set(-.56,2.05,0);
 const base=make(new THREE.BoxGeometry(1.8,.18,1.35),dark,fallRig);base.position.set(0,.08,0);
 const ruler=make(new THREE.BoxGeometry(.035,3.6,.035),chrome,fallRig);ruler.position.set(.53,2.05,.2);
 for(let n=0;n<=10;n++){const tick=make(new THREE.BoxGeometry(.25,.025,.045),chrome,fallRig);tick.position.set(.39,.35+n*.34,.22);}
 const fallBall=make(new THREE.SphereGeometry(.25,48,36),alloy,fallRig);fallBall.position.set(0,3.75,.35);
 const catchPad=make(new THREE.CylinderGeometry(.52,.58,.12,48),rubber,fallRig);catchPad.position.set(0,.24,.35);
 const orbitRig=new THREE.Group();scene.add(orbitRig);
 const earthMat=new THREE.MeshPhysicalMaterial({color:'#397fa4',metalness:.12,roughness:.38,clearcoat:.45});
 const earth=make(new THREE.SphereGeometry(.82,64,48),earthMat,orbitRig);earth.position.set(0,1.15,0);
 const orbitPath=new THREE.Mesh(new THREE.TorusGeometry(2.35,.018,8,160),chrome);orbitPath.rotation.x=Math.PI/2.35;orbitPath.position.set(0,1.15,0);orbitRig.add(orbitPath);
 const satellite=new THREE.Group();orbitRig.add(satellite);
 const satBody=make(new THREE.BoxGeometry(.34,.24,.28),alloy,satellite);
 const satCore=make(new THREE.SphereGeometry(.16,24,20),brass,satellite);
 for(const side of [-1,1]){const panel=make(new THREE.BoxGeometry(.72,.035,.42),paint,satellite);panel.position.x=side*.57;const frame=make(new THREE.BoxGeometry(.76,.025,.46),dark,satellite);frame.position.x=side*.57;frame.position.z=-.01;}
 const projectileRig=new THREE.Group();scene.add(projectileRig);
 const cannonBase=make(new THREE.CylinderGeometry(.52,.65,.24,48),dark,projectileRig);cannonBase.position.set(-2.55,.22,0);
 const cannonTurn= new THREE.Group();cannonTurn.position.set(-2.55,.38,0);projectileRig.add(cannonTurn);
 const carriage=make(new THREE.BoxGeometry(1.05,.32,.72),brass,cannonTurn);carriage.position.set(0,.10,0);
 const barrel=make(new THREE.CylinderGeometry(.19,.24,1.65,48,1,true),dark,cannonTurn);barrel.rotation.z=-Math.PI/2;barrel.position.set(.72,.36,0);
 const muzzle=make(new THREE.TorusGeometry(.205,.035,12,48),alloy,cannonTurn);muzzle.position.set(1.55,.36,0);muzzle.rotation.y=Math.PI/2;
 const projectileBall=make(new THREE.SphereGeometry(.18,40,32),brass,projectileRig);
 const ground3d=make(new THREE.BoxGeometry(9,.12,1.7),towerMat,projectileRig);ground3d.position.set(0,.04,0);
 kinematics3D.scene=scene;kinematics3D.camera=camera;kinematics3D.roadGroup=roadGroup;kinematics3D.car=car;kinematics3D.wheels=wheels;kinematics3D.fallRig=fallRig;kinematics3D.orbitRig=orbitRig;kinematics3D.projectileRig=projectileRig;kinematics3D.fallBall=fallBall;kinematics3D.satellite=satellite;kinematics3D.cannonTurn=cannonTurn;kinematics3D.projectileBall=projectileBall;kinematics3D.model=active;
}
function renderKinematics3D(){
 const layer=document.getElementById('kinematics3DCanvas');
 const models=['uniform','motion','freefall','circular','projectile'];
 if(!models.includes(active)){if(layer)layer.style.visibility='hidden';return;}
 if(!window.THREE)return false;
 try{if(!kinematics3D.renderer||kinematics3D.model!==active)setupKinematics3D();}catch(error){console.error('Kinematics 3D setup failed:',error);return false;}
 const d=kinematics3D;if(!d.renderer||!d.scene||!d.camera)return false;
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 if(layer){layer.style.visibility='visible';layer.style.height=canvas.clientHeight+'px';layer.style.top=(document.querySelector('.sim-head')?.offsetHeight||44)+'px';}
 d.renderer.setSize(r.width,r.height,false);d.camera.aspect=r.width/r.height;
 const show=(obj,on)=>{if(obj)obj.visible=!!on;};
 show(d.car,active==='uniform'||active==='motion');show(d.roadGroup,active==='uniform'||active==='motion');show(d.fallRig,active==='freefall');show(d.orbitRig,active==='circular');show(d.projectileRig,active==='projectile');
 if(active==='uniform'||active==='motion'){
  d.camera.position.set(4.5,2.9,8.9);d.camera.lookAt(0,.95,0);
  let distance=0,limit=75;
  if(active==='uniform'){const v=values.vu,cycle=limit/Math.max(v,.01),t=elapsed%Math.max(1,cycle);distance=Math.min(limit,v*t);}
  else{const a=values.a,tEnd=a>0?(-values.v0+Math.sqrt(values.v0*values.v0+2*a*50))/a:50/Math.max(values.v0,.1),t=elapsed%(tEnd+1),q=Math.min(t,tEnd);distance=Math.min(50,values.v0*q+.5*a*q*q);limit=50;}
  d.car.position.set(-2.2+(distance/limit)*4.4,0,0);d.wheels.forEach(w=>{w.rotation.z=distance/.385;});
 }else if(active==='freefall'){
  d.camera.position.set(5.4,4.1,8.8);d.camera.lookAt(0,2.05,0);
  const h0=values.hf,g=10,tEnd=Math.sqrt(2*h0/g),cycle=tEnd+1.2,t=elapsed%cycle,simT=Math.min(t,tEnd),distance=.5*g*simT*simT;
  d.fallBall.position.y=3.75-Math.min(3.4,distance/Math.max(h0,1)*3.4);
 }else if(active==='circular'){
  d.camera.position.set(5.5,4.0,8.2);d.camera.lookAt(0,1.15,0);
  const radius=1.35+(values.r-1)/9*1.45,phase=elapsed*values.vc/values.r;
  d.satellite.position.set(Math.cos(phase)*radius,1.15+Math.sin(phase)*radius*.42,Math.sin(phase)*radius);
  d.satellite.rotation.y=-phase;
  d.orbitRig.children.forEach(o=>{if(o.geometry&&o.geometry.type==='TorusGeometry')o.scale.setScalar(radius/2.35);});
 }else if(active==='projectile'){
  d.camera.position.set(4.2,4.0,10.5);d.camera.lookAt(0,1.3,0);
  const v=values.vp,angle=values.angle*Math.PI/180,g=10,h0=values.h0;
  const vx=v*Math.cos(angle),vy=v*Math.sin(angle),flight=(vy+Math.sqrt(vy*vy+2*g*h0))/g,range=vx*flight,maxHeight=h0+vy*vy/(2*g),scale=Math.min(.28,5.0/Math.max(range,1),2.5/Math.max(maxHeight,1));
  const t=elapsed%(flight+1),q=Math.min(t,flight),x=vx*q,y=h0+vy*q-.5*g*q*q;
  d.cannonTurn.rotation.z=angle;
  d.projectileBall.position.set(-2.55+1.55*Math.cos(angle)+x*scale,.38+1.55*Math.sin(angle)+y*scale,.05);
 }
 d.camera.updateProjectionMatrix();d.renderer.setClearColor(0x000000,0);d.renderer.render(d.scene,d.camera);return true;
}
function drawKinematicsOverlay(w,h){
 const left=w*.065;
 if(active==='uniform'){const v=values.vu,limit=75,t=elapsed%(limit/Math.max(v,.01)),dist=Math.min(limit,v*t);text('v = '+v.toFixed(2)+' м/с',left,30,16,themeColor('--ui-accent-strong','#a94370'),true);text('s = '+dist.toFixed(2)+' м',left,54,13);text('Равномерное движение',left,78,12);}
 else if(active==='motion'){const p=values,a=p.a,limit=50,tEnd=a>0?(-p.v0+Math.sqrt(p.v0*p.v0+2*a*limit))/a:limit/Math.max(p.v0,.1),t=Math.min(elapsed%(tEnd+1),tEnd),v=p.v0+a*t,dist=p.v0*t+.5*a*t*t;text('v = '+v.toFixed(2)+' м/с',left,30,16,themeColor('--ui-accent-strong','#a94370'),true);text('s = '+dist.toFixed(2)+' м',left,54,13);text('a = '+a.toFixed(2)+' м/с²',left,78,12);text('Равноускоренное движение',left,102,12);}
 else if(active==='freefall'){const h0=values.hf,tEnd=Math.sqrt(2*h0/10),t=Math.min(elapsed%(tEnd+1.2),tEnd),v=10*t,s=5*t*t;text('h₀ = '+h0.toFixed(1)+' м',left,30,15,themeColor('--ui-accent-strong','#a94370'),true);text('v = '+v.toFixed(2)+' м/с',left,54,13);text('s = '+s.toFixed(2)+' м',left,77,13);text('g = 10 м/с²',left,100,12);}
 else if(active==='circular'){const R=values.r,v=values.vc,omega=v/R,an=v*v/R;text('R = '+R.toFixed(1)+' м',left,30,15,themeColor('--ui-accent-strong','#a94370'),true);text('v = '+v.toFixed(2)+' м/с',left,54,13);text('ω = '+omega.toFixed(2)+' рад/с',left,77,13);text('aₙ = '+an.toFixed(2)+' м/с²',left,100,12);}
 else if(active==='projectile'){const v=values.vp,a=values.angle*Math.PI/180,g=10,vx=v*Math.cos(a),vy=v*Math.sin(a),t=(vy+Math.sqrt(vy*vy+2*g*values.h0))/g,sx=vx*t,hm=values.h0+vy*vy/(2*g);text('v₀ = '+v.toFixed(1)+' м/с',left,30,15,themeColor('--ui-accent-strong','#a94370'),true);text('θ = '+values.angle.toFixed(0)+'°',left,54,13);text('Дальность = '+sx.toFixed(2)+' м',left,77,13);text('h max = '+hm.toFixed(2)+' м',left,100,12);}
}
function drawUniform(w,h){
 grid(w,h);const v=values.vu,limit=75,cycle=limit/Math.max(v,.01),t=elapsed%Math.max(1,cycle),dist=Math.min(limit,v*t),left=w*.1,right=w*.9,roadY=h*.68,x=left+48+dist/limit*(right-left-96);
 // Road and ground are rendered in the 3D scene.
 // Шкала пути расположена под дорожным полотном, отдельно от автомобиля.
 const rulerY=roadY+62;
 ctx.save();ctx.strokeStyle='#65736b';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(left,rulerY);ctx.lineTo(right,rulerY);ctx.stroke();
 for(let i=0;i<=10;i++){const xx=left+(right-left)*i/10;ctx.strokeStyle='#87948b';ctx.beginPath();ctx.moveTo(xx,rulerY-5);ctx.lineTo(xx,rulerY+5);ctx.stroke();text((i*7.5).toFixed(1)+' м',xx-12,rulerY+19,9);}
 ctx.restore();
 
 if(v>.001)drawArrow(x,roadY-66,Math.min(90,18+v*4),2,themeColor('--ui-accent','#d96f9b'),1,0);
 text('v = '+v.toFixed(2)+' м/с',w*.07,30,16,themeColor('--ui-accent-strong','#a94370'),true);text('s = '+dist.toFixed(2)+' м',w*.07,54,13);
 text('Автомобиль движется с постоянной скоростью',w*.07,h*.18,12);addTrailPoint(x,roadY-17);
}
function drawFreefall(w,h){grid(w,h);const h0=values.hf,g=10,tEnd=Math.sqrt(2*h0/g),cycle=tEnd+1.2,t=elapsed%cycle,simT=Math.min(t,tEnd),s=.5*g*simT*simT,v=g*simT,yTop=h*.18,yGround=h*.79,scale=(yGround-yTop)/h0,y=yTop+s*scale,x=w*.55,r=13;labMetal(x-34,yTop-22,68,9,3);labMetal(x-19,yTop-13,38,7,2);ctx.strokeStyle='#a2aaa1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-42,yTop-10);ctx.lineTo(x-42,yGround);ctx.stroke();for(let i=0;i<=10;i++){const yy=yTop+i*(yGround-yTop)/10;ctx.strokeStyle='#87948b';ctx.beginPath();ctx.moveTo(x-42,yy);ctx.lineTo(x-34-(i%5===0?0:4),yy);ctx.stroke();if(i%2===0)text((h0-i*h0/10).toFixed(0)+' м',x-82,yy+4,9);}labMetal(w*.25,yGround,w*.5,12,3);ctx.fillStyle='#8b9690';ctx.fillRect(x-19,yTop-24,38,4);ctx.strokeStyle='#8b9690';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,yTop-20);ctx.lineTo(x,yTop-13);ctx.stroke();kinBall(x,y,r,'#b8c2c6');if(v>.001){const vLen=Math.min(95,18+v*3.5);drawArrow(x+24,y,vLen,0,themeColor('--ui-accent','#d96f9b'),0,1);text('v',x+31,y+vLen+13,12,themeColor('--ui-accent','#d96f9b'),true);}text('h₀ = '+h0.toFixed(1)+' м',w*.07,30,14,themeColor('--ui-accent-strong','#a94370'),true);text('v = '+v.toFixed(2)+' м/с',w*.07,54,14,themeColor('--ui-accent','#d96f9b'),true);text('t падения = '+tEnd.toFixed(2)+' с',w*.07,78,13);text('g = 10 м/с² (принято)',w*.07,h*.92,12);addTrailPoint(x,y);}
function addTrailPoint(x,y){if(!trailOn)return;if(lastTrailTime<0||elapsed-lastTrailTime>.055){trailPoints.push({x:x,y:y,t:elapsed});lastTrailTime=elapsed;}if(trailPoints.length>180)trailPoints.shift();}
function drawTrail(){if(!trailOn||trailPoints.length<2)return;ctx.save();for(let i=0;i<trailPoints.length;i++){const q=trailPoints[i],fade=i/trailPoints.length;ctx.globalAlpha=.08+.42*fade;ctx.fillStyle=themeColor('--ui-accent','#d96f9b');ctx.beginPath();ctx.arc(q.x,q.y,2+2*fade,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;ctx.restore();}
function drawGraph(){const dpr=Math.min(devicePixelRatio||1,2),r=graphCanvas.getBoundingClientRect();if(!r.width||!r.height)return;graphCanvas.width=Math.round(r.width*dpr);graphCanvas.height=Math.round(r.height*dpr);graphCtx.setTransform(dpr,0,0,dpr,0,0);const gc=graphCtx,gw=r.width,gh=r.height;gc.clearRect(0,0,gw,gh);gc.fillStyle=themeColor('--scene-bg','#fff7fa');gc.fillRect(0,0,gw,gh);gc.strokeStyle=themeColor('--scene-grid','#f0d7e1');gc.lineWidth=1;for(let i=0;i<=5;i++){const xx=42+(gw-54)*i/5,yy=18+(gh-35)*i/5;gc.beginPath();gc.moveTo(xx,18);gc.lineTo(xx,gh-17);gc.moveTo(42,yy);gc.lineTo(gw-12,yy);gc.stroke();}gc.strokeStyle='#92978e';gc.lineWidth=1.5;gc.beginPath();gc.moveTo(42,gh-17);gc.lineTo(gw-12,gh-17);gc.moveTo(42,gh-17);gc.lineTo(42,18);gc.stroke();let tMax=8,yMax=50;if(active==='freefall'){tMax=Math.sqrt(2*values.hf/10);yMax=values.hf;}else if(active==='projectile'){tMax=Math.max(1,(values.vp*Math.sin(values.angle*Math.PI/180)+Math.sqrt((values.vp*Math.sin(values.angle*Math.PI/180))**2+2*10*values.h0))/10);yMax=Math.max(10,values.vp*Math.cos(values.angle*Math.PI/180)*tMax);}else if(active==='motion'){tMax=Math.max(1,(-values.v0+Math.sqrt(values.v0*values.v0+2*values.a*50))/Math.max(values.a,.001));yMax=50;}else if(active==='uniform'){tMax=Math.max(1,75/Math.max(values.vu,.01));yMax=75;}else if(active==='circular'){tMax=2*Math.PI*values.r/values.vc;yMax=2*Math.PI*values.r;}gc.strokeStyle=themeColor('--ui-accent-strong','#a94370');gc.lineWidth=2.5;gc.beginPath();for(let i=0;i<=100;i++){const t=tMax*i/100;let val=0;if(active==='uniform')val=values.vu*t;else if(active==='motion')val=values.v0*t+.5*values.a*t*t;else if(active==='freefall')val=.5*10*t*t;else if(active==='projectile')val=values.vp*Math.cos(values.angle*Math.PI/180)*t;else if(active==='circular')val=values.vc*t;const x=42+(gw-54)*t/tMax,y=gh-17-(gh-35)*Math.min(1,val/yMax);if(i===0)gc.moveTo(x,y);else gc.lineTo(x,y);}gc.stroke();gc.fillStyle=themeColor('--scene-muted','#885d70');gc.font='11px Arial Narrow,Arial,sans-serif';gc.fillText('s(t), м',7,14);gc.fillText('t, с',gw-28,gh-3);}
function drawMotion(w,h){
 grid(w,h);const p=values,a=p.a,limit=50,tEnd=a>0?(-p.v0+Math.sqrt(p.v0*p.v0+2*a*limit))/a:limit/Math.max(p.v0,.1),cycle=tEnd+1,t=elapsed%cycle,simT=Math.min(t,tEnd),v=p.v0+a*simT,dist=p.v0*simT+.5*a*simT*simT,roadY=h*.72,left=w*.1,right=w*.9,x=left+48+Math.min(1,dist/limit)*(right-left-96);
 // Road and ground are rendered in the 3D scene.
 drawArrow(x,roadY-62,Math.min(90,18+v*4),2,themeColor('--ui-accent-strong','#a94370'),1,0);drawArrow(x,roadY-82,Math.min(78,12+a*17),2,themeColor('--ui-accent-strong','#a94370'),1,0);
 text('v = '+v.toFixed(2)+' м/с',left,30,16,themeColor('--ui-accent-strong','#a94370'),true);text('s = '+dist.toFixed(2)+' м',left,54,13);text('a = '+a.toFixed(2)+' м/с²',left,76,13,themeColor('--ui-accent-strong','#a94370'),true);text('Автомобиль разгоняется на прямом участке дороги',left,h*.18,12);addTrailPoint(x,roadY-17);
}
function drawCircular(w,h){grid(w,h);const R=values.r,v=values.vc,omega=v/R,T=2*Math.PI/omega,an=v*v/R,cx=w*.51,cy=h*.5,minOrbit=Math.min(w,h)*.23,maxOrbit=Math.min(w,h)*.36,orbit=minOrbit+(R-1)/9*(maxOrbit-minOrbit),phase=elapsed*omega%(2*Math.PI),x=cx+orbit*Math.cos(phase),y=cy+orbit*Math.sin(phase),earthR=Math.min(w,h)*.105;ctx.strokeStyle='#9bb4b5';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(cx,cy,orbit,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);kinEarth(cx,cy,earthR);ctx.strokeStyle='rgba(239,121,93,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y);ctx.stroke();kinSatellite(x,y,.72,phase+Math.PI/2);const tx=-Math.sin(phase),ty=Math.cos(phase);drawArrow(x,y,Math.min(75,18+v*3),0,themeColor('--ui-accent','#d96f9b'),tx,ty);drawArrow(x,y,Math.min(70,16+an*2),0,themeColor('--ui-accent-strong','#a94370'),cx-x,cy-y);text('v',x+tx*42+5,y+ty*42,12,themeColor('--ui-accent','#d96f9b'),true);text('aₙ',x+(cx-x)*.24+5,y+(cy-y)*.24,12,themeColor('--ui-accent-strong','#a94370'),true);text('Спутник движется по круговой орбите',w*.06,28,13);text('v = '+v.toFixed(2)+' м/с',w*.06,54,14,themeColor('--ui-accent-strong','#a94370'),true);text('R = '+R.toFixed(1)+' м',w*.06,78,13);text('ω = '+omega.toFixed(2)+' рад/с · aₙ = '+an.toFixed(2)+' м/с²',w*.06,h*.9,12,themeColor('--ui-accent-strong','#a94370'),true);text('T = '+T.toFixed(2)+' с',w*.06,h*.95,12);addTrailPoint(x,y);}
function drawProjectile(w,h){
 grid(w,h);
 const v=values.vp,theta=values.angle*Math.PI/180,g=10;
 const vx=v*Math.cos(theta),vy=v*Math.sin(theta);
 const ground=h*.79,left=w*.06,right=w*.94;
 const barrelLen=Math.min(62,Math.max(46,w*.155));
 // Геометрия лафета фиксирована: угол меняет только ствол вокруг шарнира.
 const pivotX=w*.145;
 // Масштаб не зависит от угла — поэтому шарнир и основание не подпрыгивают
 // при изменении направления ствола.
 const maxFlight=(v/10)+Math.sqrt((v/10)**2+2*(values.h0+barrelLen/Math.max(1,w*.62)*10)/10);
 const maxRange=v*maxFlight;
 const maxHeight=values.h0+barrelLen/10+v*v/20;
 const scale=Math.min(w*.67/Math.max(maxRange,1),h*.43/Math.max(maxHeight,1));
 const pivotY=ground-27-values.h0*scale;
 const muzzleX=pivotX+barrelLen*Math.cos(theta);
 const muzzleY=pivotY-barrelLen*Math.sin(theta);
 const launchHeight=(ground-muzzleY)/scale;
 const flight=(vy+Math.sqrt(vy*vy+2*g*launchHeight))/g;
 const range=vx*flight,maxY=launchHeight+vy*vy/(2*g);
 const p=elapsed%(flight+1),t=Math.min(p,flight);
 const drawX=muzzleX+vx*t*scale;
 const drawY=muzzleY-vy*t*scale+.5*g*t*t*scale;
 ctx.fillStyle='#dfe5dd';ctx.fillRect(left,ground,right-left,h*.09);
 ctx.fillStyle='#7e8981';ctx.fillRect(left,ground,right-left,5);
 ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.5;ctx.setLineDash([12,10]);
 ctx.beginPath();ctx.moveTo(left,ground+25);ctx.lineTo(right,ground+25);ctx.stroke();ctx.setLineDash([]);
 // Неподвижная платформа, колёса и опорная стойка.
 const baseY=ground-7;
 ctx.fillStyle='#293b38';ctx.beginPath();ctx.roundRect(pivotX-35,baseY-8,72,10,3);ctx.fill();
 for(const wx of [pivotX-23,pivotX+24]){
  ctx.fillStyle='#263432';ctx.beginPath();ctx.arc(wx,baseY+5,9,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#87958f';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#aeb8b1';ctx.beginPath();ctx.arc(wx,baseY+5,3,0,Math.PI*2);ctx.fill();
 }
 ctx.fillStyle='#586963';ctx.beginPath();ctx.moveTo(pivotX-15,baseY-8);ctx.lineTo(pivotX-10,pivotY+3);ctx.lineTo(pivotX+11,pivotY+3);ctx.lineTo(pivotX+17,baseY-8);ctx.closePath();ctx.fill();
 // Ствол вращается только вокруг шарнира, а не вокруг дула.
 ctx.save();ctx.translate(pivotX,pivotY);ctx.rotate(-theta);
 const barrel=ctx.createLinearGradient(0,-11,0,11);
 barrel.addColorStop(0,'#d9e0db');barrel.addColorStop(.24,'#9aa8a1');barrel.addColorStop(.68,'#52645e');barrel.addColorStop(1,'#263b37');
 ctx.fillStyle=barrel;ctx.strokeStyle='#293d39';ctx.lineWidth=1.8;
 ctx.beginPath();ctx.roundRect(0,-9,barrelLen,18,4);ctx.fill();ctx.stroke();
 ctx.fillStyle='#344943';ctx.beginPath();ctx.roundRect(5,-12,13,24,3);ctx.fill();
 ctx.fillStyle='#aab6af';ctx.beginPath();ctx.roundRect(barrelLen-7,-12,8,24,2);ctx.fill();
 ctx.strokeStyle='#42564f';ctx.lineWidth=1.3;ctx.stroke();
 ctx.fillStyle='#172522';ctx.beginPath();ctx.ellipse(barrelLen,0,2.4,7.2,0,0,Math.PI*2);ctx.fill();
 ctx.restore();
 // Шарнир поверх крепления, строго в одной и той же точке.
 ctx.fillStyle='#89958f';ctx.beginPath();ctx.arc(pivotX,pivotY,10,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#394b48';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#d6ddd7';ctx.beginPath();ctx.arc(pivotX,pivotY,3,0,Math.PI*2);ctx.fill();
 // Траектория начинается точно в центре дула при любом угле.
 ctx.strokeStyle=themeColor('--ui-accent-strong','#a94370');ctx.lineWidth=2.4;ctx.beginPath();
 for(let i=0;i<=120;i++){const ti=flight*i/120,xx=muzzleX+vx*ti*scale,yy=muzzleY-vy*ti*scale+.5*g*ti*ti*scale;if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);}
 ctx.stroke();
 ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.globalAlpha=.42;
 for(let i=0;i<=10;i++){const ti=flight*i/10,xx=muzzleX+vx*ti*scale,yy=muzzleY-vy*ti*scale+.5*g*ti*ti*scale;ctx.beginPath();ctx.arc(xx,yy,2.5,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;
 kinBall(drawX,drawY,10,'#aebbc0');
 const vNow=Math.hypot(vx,vy-g*t),dir=Math.atan2(vy-g*t,vx);
 drawArrow(drawX,drawY,Math.min(85,16+vNow*2.7),2,themeColor('--ui-accent','#d96f9b'),Math.cos(dir),-Math.sin(dir));
 ctx.strokeStyle=themeColor('--ui-accent-strong','#a94370');ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(pivotX,pivotY,25,-theta,0);ctx.stroke();
 text('θ',pivotX+27,pivotY-9,11,themeColor('--ui-accent-strong','#a94370'),true);
 text('v₀ = '+v.toFixed(1)+' м/с · θ = '+values.angle+'°',w*.06,26,14,themeColor('--ui-accent-strong','#a94370'),true);
 text('Текущая скорость: '+vNow.toFixed(2)+' м/с',w*.06,48,13,themeColor('--ui-accent','#d96f9b'),true);
 text('Высота вылета: '+launchHeight.toFixed(2)+' м',w*.06,72,13);
 text('Время полёта: '+flight.toFixed(2)+' с',w*.06,96,13);
 text('Дальность: '+range.toFixed(2)+' м',w*.06,120,13);
 text('Максимальная высота: '+maxY.toFixed(2)+' м',w*.06,144,13);
 text('Без сопротивления воздуха · g = 10 м/с²',w*.06,h*.94,11);
 addTrailPoint(drawX,drawY);
}
function drawArrow(x,y,length,thickness=2,color=themeColor('--ui-accent-strong','#a94370'),ux=1,uy=0){const mag=Math.hypot(ux,uy)||1,dx=ux/mag*length,dy=uy/mag*length,head=Math.max(8,Math.min(14,length*.22));ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();const a=Math.atan2(dy,dx);ctx.beginPath();ctx.moveTo(x+dx,y+dy);ctx.lineTo(x+dx-head*Math.cos(a-.5),y+dy-head*Math.sin(a-.5));ctx.lineTo(x+dx-head*Math.cos(a+.5),y+dy-head*Math.sin(a+.5));ctx.closePath();ctx.fill();}
function drawEnergy(w,h){
 renderDynamics3D();
 const m=values.m,h0=values.h,g=10;
 let ep=0,ek=0,total=m*g*h0,v=0,status='';
 if(active==='energyPend'){
  const Lp=12,theta0=Math.acos(Math.max(-1,1-h0/Lp)),correction=1+theta0**2/16+11*theta0**4/3072+173*theta0**6/737280,T=2*Math.PI*Math.sqrt(Lp/g)*correction,angle=theta0*Math.cos(2*Math.PI*(elapsed%T)/T),hi=Lp*(1-Math.cos(angle));
  v=Math.sqrt(Math.max(0,2*g*(h0-hi)));ep=m*g*hi;ek=.5*m*v*v;total=ep+ek;status='Маятник: в крайних точках Eₚ max, в нижней точке Eₖ max';
 }else if(active==='energyFall'){
  const tf=Math.sqrt(2*h0/g),t=elapsed%(tf+1),drop=Math.min(h0,.5*g*t*t);
  v=Math.sqrt(2*g*drop);ep=m*g*(h0-drop);ek=.5*m*v*v;total=ep+ek;status='Свободное падение без сопротивления воздуха';
 }else{
  const L=12,hPhys=Math.min(h0,L*.95),a=g*hPhys/L,td=Math.sqrt(2*L/a),t=elapsed%(td+1.15),dist=Math.min(L,.5*a*Math.min(t,td)**2),hi=hPhys*(1-dist/L);
  v=Math.sqrt(Math.max(0,2*g*(hPhys-hi)));ep=m*g*hi;ek=.5*m*v*v;total=ep+ek;status='Скольжение без трения: Eₖ + Eₚ = const';
 }
 // Один блок результатов рисуется общей функцией drawComputedReadout() в верхнем левом углу.
 // Здесь оставляем только наглядное сравнение долей потенциальной и кинетической энергии.
 const bx=w-65,by=h*.76,bw=18,bh=h*.43,base=h*.82,den=total||1;
 ctx.save();
 ctx.fillStyle=themeColor('--scene-panel','rgba(255,250,253,.95)');ctx.fillRect(bx-16,base-bh-30,68,bh+58);
 ctx.fillStyle='#e2d9c8';ctx.fillRect(bx,base-bh,bw,bh);
 ctx.fillStyle='#d18b38';ctx.fillRect(bx,base-bh*(ep/den),bw,bh*(ep/den));
 ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.fillRect(bx+25,base-bh*(ek/den),bw,bh*(ek/den));
 text('Eₚ',bx,base+16,11,'#b77a28',true);text('Eₖ',bx+25,base+16,11,themeColor('--ui-accent-strong','#a94370'),true);
 text(status,18,h-15,11,themeColor('--scene-ink','#54283b'),true);
 ctx.restore();
}
function drawParallelRealistic(w,h){
 const U=values.Up,R1=values.R1p,R2=values.R2p,I1=U/R1,I2=U/R2,It=I1+I2;
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const wire=(pts,color="#303b38",width=7)=>{ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1]));for(let k=1;k<pts.length;k++)ctx.lineTo(X(pts[k][0]),Y(pts[k][1]));ctx.strokeStyle=color;ctx.lineWidth=width*S;ctx.stroke();ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1])-1*S);for(let k=1;k<pts.length;k++)ctx.lineTo(X(pts[k][0]),Y(pts[k][1])-1*S);ctx.strokeStyle="#bd805b";ctx.lineWidth=1.5*S;ctx.stroke();ctx.restore();};
 const dot=(x,y)=>{ctx.beginPath();ctx.arc(X(x),Y(y),3.2*S,0,Math.PI*2);ctx.fillStyle="#f1ad42";ctx.fill();ctx.strokeStyle="#fff0c8";ctx.lineWidth=1*S;ctx.stroke();};
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(510));ctx.stroke();}for(let y=90;y<510;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 t("ЛАБОРАТОРНЫЙ СТЕНД · ПАРАЛЛЕЛЬНОЕ СОЕДИНЕНИЕ",62,62,18,"#f4f2e8",true);
 t("U = const",840,62,14,"#d7e3c9",true);
 // Two common buses. Every component branch joins the same pair of nodes.
 const lx=205,rx=795,top=165,bottom=420;
 wire([[lx,top],[rx,top]]);
 wire([[lx,bottom],[rx,bottom]]);
 // Main source leg: ammeter and battery are in series with the parallel network.
 wire([[lx,top],[lx,220]]);
 wire([[lx,315],[lx,360]]);
 wire([[lx,383],[lx,bottom]]);
 // Ammeter housing and dial
 ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=8*S;rr(158,220,94,95,12,"#303a35","#1f2924",2);ctx.restore();
 rr(166,228,78,62,8,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
 ctx.beginPath();ctx.arc(X(205),Y(270),X(22),Math.PI,Math.PI*2);ctx.strokeStyle="#6e786f";ctx.lineWidth=2*S;ctx.stroke();
 for(let k=0;k<=6;k++){const a=Math.PI+Math.PI*k/6;ctx.beginPath();ctx.moveTo(X(205+17*Math.cos(a)),Y(270+17*Math.sin(a)));ctx.lineTo(X(205+21*Math.cos(a)),Y(270+21*Math.sin(a)));ctx.stroke();}
 ctx.beginPath();ctx.moveTo(X(205),Y(270));ctx.lineTo(X(205+14*Math.cos(Math.PI+Math.min(1,It/5)*Math.PI)),Y(270+14*Math.sin(Math.PI+Math.min(1,It/5)*Math.PI)));ctx.strokeStyle="#bd5748";ctx.lineWidth=2*S;ctx.stroke();
 t("A",198,278,14,themeColor('--scene-ink','#54283b'),true);t("АМПЕРМЕТР",168,305,10,"#f4f2e8",true);
 t("I = "+It.toFixed(2)+" А",164,338,12,themeColor('--scene-ink','#54283b'),true);
 // Battery is drawn directly into the lower section of the same source leg.
 ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(184),Y(360));ctx.lineTo(X(226),Y(360));ctx.moveTo(X(192),Y(383));ctx.lineTo(X(218),Y(383));ctx.stroke();
 t("+",166,365,15,"#a44b42",true);t("−",230,389,15,"#536b9a",true);
 t("ИСТОЧНИК",166,405,10,"#5a655b",true);
 // Two vertical resistor branches, each connected between the same upper/lower buses.
 const drawResistor=(x,name,resistance,current,phase)=>{
  wire([[x,top],[x,220]]);
  wire([[x,365],[x,bottom]]);
  ctx.save();ctx.shadowColor="rgba(30,35,30,.25)";ctx.shadowBlur=8*S;ctx.shadowOffsetY=3*S;
  rr(x-25,218,50,150,12,"#d7c6a2","#826e4d",1.8);ctx.restore();
  const grad=ctx.createLinearGradient(X(x-24),0,X(x+24),0);grad.addColorStop(0,"#f5e7c9");grad.addColorStop(.5,"#d6bd91");grad.addColorStop(1,"#aa936d");
  rr(x-20,224,40,138,9,grad,"#9b815b",1);
  for(const yy of [242,258,330,346]){ctx.fillStyle=yy<290?"#79513c":"#b77a35";ctx.fillRect(X(x-20),Y(yy),X(40),Y(6));}
  rr(x-12,210,24,14,4,"#b8b9b1","#6f7770",1);rr(x-12,362,24,14,4,"#b8b9b1","#6f7770",1);
  t(name,x-10,293,16,"#37423a",true);t(resistance+" Ом",x+36,296,13,"#49544a",true);
  const speed=Math.min(1.7,.22+current*.42),p=(elapsed*speed+phase)%1;
  for(let n=0;n<7;n++){const q=(p+n/7)%1;let yy;if(q<.22)yy=top+(220-top)*q/.22;else if(q<.78)yy=220+145*(q-.22)/.56;else yy=365+(bottom-365)*(q-.78)/.22;dot(x,yy);}
 };
 drawResistor(385,"R₁",R1,I1,0);drawResistor(735,"R₂",R2,I2,.31);
 // Voltmeter is connected in parallel across the same two nodes as R1.
 wire([[555,top],[555,218]],themeColor('--scene-muted','#885d70'),3);
 wire([[555,365],[555,bottom]],themeColor('--scene-muted','#885d70'),3);
 ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=8*S;rr(500,218,110,147,12,"#303a35","#1f2924",2);ctx.restore();
 rr(508,226,94,118,8,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
 ctx.beginPath();ctx.arc(X(555),Y(274),X(34),0,Math.PI*2);ctx.fillStyle="#fffdf3";ctx.fill();ctx.strokeStyle="#8d988d";ctx.lineWidth=2*S;ctx.stroke();
 for(let k=0;k<=8;k++){const a=Math.PI*.78+Math.PI*1.44*k/8;ctx.beginPath();ctx.moveTo(X(555+27*Math.cos(a)),Y(274+27*Math.sin(a)));ctx.lineTo(X(555+32*Math.cos(a)),Y(274+32*Math.sin(a)));ctx.strokeStyle="#6c786d";ctx.lineWidth=1.5*S;ctx.stroke();}
 const needle=Math.PI*1.1+Math.min(1,U/30)*Math.PI*.8;ctx.beginPath();ctx.moveTo(X(555),Y(274));ctx.lineTo(X(555+23*Math.cos(needle)),Y(274+23*Math.sin(needle)));ctx.strokeStyle="#bd5748";ctx.lineWidth=2.5*S;ctx.stroke();
 t("V",548,283,15,themeColor('--scene-ink','#54283b'),true);t("ВОЛЬТМЕТР",513,321,10,"#f4f2e8",true);t("U₁ = "+U.toFixed(1)+" В",515,338,11,themeColor('--scene-ink','#54283b'),true);
 // Node markers emphasize that R1, R2 and the voltmeter share the same voltage.
 for(const x of [385,555,735])for(const y of [top,bottom]){ctx.beginPath();ctx.arc(X(x),Y(y),4.5*S,0,Math.PI*2);ctx.fillStyle="#d8a34b";ctx.fill();ctx.strokeStyle="#fff1ce";ctx.lineWidth=1*S;ctx.stroke();}
 t("I₁ = "+I1.toFixed(2)+" А",330,190,13,"#9b6330",true);
 t("I₂ = "+I2.toFixed(2)+" А",680,190,13,"#9b6330",true);
 t("ОБЩИЙ ТОК",155,205,10,"#5b675d",true);
 rr(55,478,890,48,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);
 t("I = I₁ + I₂     ·     I₁ = U/R₁     ·     I₂ = U/R₂",78,498,14,themeColor('--scene-ink','#54283b'),true);
 t("U = "+U+" В     R₁ = "+R1+" Ом     R₂ = "+R2+" Ом     I = "+It.toFixed(2)+" А",78,518,12,themeColor('--scene-muted','#885d70'),true);
}
function drawSeriesRealistic(w,h){
 const U=values.Us,R1=values.R1s,R2=values.R2s,Rt=R1+R2,I=U/Rt,U1=I*R1,U2=I*R2;
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const wire=(pts,color="#303b38",width=7)=>{ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1]));for(let k=1;k<pts.length;k++)ctx.lineTo(X(pts[k][0]),Y(pts[k][1]));ctx.strokeStyle=color;ctx.lineWidth=width*S;ctx.stroke();ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1])-1*S);for(let k=1;k<pts.length;k++)ctx.lineTo(X(pts[k][0]),Y(pts[k][1])-1*S);ctx.strokeStyle="#bd805b";ctx.lineWidth=1.5*S;ctx.stroke();ctx.restore();};
 const dot=(x,y)=>{ctx.beginPath();ctx.arc(X(x),Y(y),3.2*S,0,Math.PI*2);ctx.fillStyle="#f1ad42";ctx.fill();ctx.strokeStyle="#fff0c8";ctx.lineWidth=1*S;ctx.stroke();};
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(510));ctx.stroke();}for(let y=90;y<510;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 t("ЛАБОРАТОРНЫЙ СТЕНД · ПОСЛЕДОВАТЕЛЬНОЕ СОЕДИНЕНИЕ",62,62,18,"#f4f2e8",true);
 t("I = const",840,62,14,"#d7e3c9",true);
 // One continuous closed loop with both resistors and the ammeter in series.
 const y=290,left=145,right=855;
 wire([[left,190],[220,190]]);
 wire([[300,190],[365,190]]);
 wire([[535,190],[650,190]]);
 wire([[820,190],[right,190],[right,410],[left,410]]);
 wire([[left,410],[left,365]]);wire([[left,350],[left,365]]);
 wire([[left,265],[left,190]]);
 // Ammeter in the only current path.
 ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=8*S;rr(215,145,90,90,12,"#303a35","#1f2924",2);ctx.restore();
 rr(223,153,74,57,8,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
 ctx.beginPath();ctx.arc(X(260),Y(184),X(20),Math.PI,Math.PI*2);ctx.strokeStyle="#6e786f";ctx.lineWidth=2*S;ctx.stroke();
 for(let k=0;k<=6;k++){const a=Math.PI+Math.PI*k/6;ctx.beginPath();ctx.moveTo(X(260+16*Math.cos(a)),Y(184+16*Math.sin(a)));ctx.lineTo(X(260+19*Math.cos(a)),Y(184+19*Math.sin(a)));ctx.stroke();}
 const aNeedle=Math.PI+Math.min(1,I/5)*Math.PI;ctx.beginPath();ctx.moveTo(X(260),Y(184));ctx.lineTo(X(260+14*Math.cos(aNeedle)),Y(184+14*Math.sin(aNeedle)));ctx.strokeStyle="#bd5748";ctx.lineWidth=2*S;ctx.stroke();
 t("A",254,192,13,themeColor('--scene-ink','#54283b'),true);t("АМПЕРМЕТР",225,229,10,"#f4f2e8",true);
 // Ceramic resistors with metal end caps and colour bands.
 const drawResistor=(x,name,resistance,voltage)=>{
  ctx.save();ctx.shadowColor="rgba(30,35,30,.25)";ctx.shadowBlur=8*S;ctx.shadowOffsetY=3*S;rr(x-82,166,164,48,12,"#d7c6a2","#826e4d",1.8);ctx.restore();
  const grad=ctx.createLinearGradient(0,Y(166),0,Y(214));grad.addColorStop(0,"#f5e7c9");grad.addColorStop(.5,"#d6bd91");grad.addColorStop(1,"#aa936d");rr(x-75,171,150,38,9,grad,"#9b815b",1);
  for(const bx of [x-55,x-39,x+40,x+56]){ctx.fillStyle=bx<x?"#79513c":"#b77a35";ctx.fillRect(X(bx),Y(171),X(7),Y(38));}
  rr(x-88,178,14,24,4,"#b8b9b1","#6f7770",1);rr(x+74,178,14,24,4,"#b8b9b1","#6f7770",1);
  t(name,x-10,195,16,"#37423a",true);t(resistance+" Ом",x-40,239,13,"#49544a",true);
  t("U"+(name==="R₁"?"₁":"₂")+" = "+voltage.toFixed(2)+" В",x-57,260,12,"#9b6330",true);
 };
 drawResistor(450,"R₁",R1,U1);drawResistor(735,"R₂",R2,U2);
 // Voltmeter connected across R1 only, not inserted into the current path.
 wire([[365,190],[365,125],[390,125]],themeColor('--scene-muted','#885d70'),3);
 wire([[535,190],[535,125],[510,125]],themeColor('--scene-muted','#885d70'),3);
 ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=8*S;rr(390,91,120,70,11,"#303a35","#1f2924",2);ctx.restore();
 rr(398,99,104,53,7,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
 ctx.beginPath();ctx.arc(X(450),Y(125),X(23),0,Math.PI*2);ctx.fillStyle="#fffdf3";ctx.fill();ctx.strokeStyle="#8d988d";ctx.lineWidth=1.5*S;ctx.fill();ctx.stroke();
 for(let k=0;k<=6;k++){const a=Math.PI*.8+Math.PI*1.4*k/6;ctx.beginPath();ctx.moveTo(X(450+18*Math.cos(a)),Y(125+18*Math.sin(a)));ctx.lineTo(X(450+21*Math.cos(a)),Y(125+21*Math.sin(a)));ctx.strokeStyle="#6c786d";ctx.stroke();}
 const vNeedle=Math.PI*1.15+Math.min(1,U1/Math.max(1,U))*Math.PI*.7;ctx.beginPath();ctx.moveTo(X(450),Y(125));ctx.lineTo(X(450+16*Math.cos(vNeedle)),Y(125+16*Math.sin(vNeedle)));ctx.strokeStyle="#bd5748";ctx.lineWidth=2*S;ctx.stroke();
 t("V",445,132,12,themeColor('--scene-ink','#54283b'),true);t("ВОЛЬТМЕТР",405,176,10,"#f4f2e8",true);
 t("U₁ = "+U1.toFixed(2)+" В",410,191,11,themeColor('--scene-ink','#54283b'),true);
 // Battery symbol on the left return leg: long and short plates are in series.
 ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(125),Y(265));ctx.lineTo(X(165),Y(265));ctx.moveTo(X(133),Y(350));ctx.lineTo(X(157),Y(350));ctx.stroke();
 t("+",105,272,15,"#a44b42",true);t("−",166,356,15,"#536b9a",true);
 t("ИСТОЧНИК",90,390,10,"#5a655b",true);
 // Charge markers move around the complete series loop, with equal density everywhere.
 const path=[[145,190],[220,190],[300,190],[365,190],[535,190],[650,190],[820,190],[855,190],[855,410],[145,410],[145,365],[145,265],[145,190]];
 const seg=[],total=path.slice(1).reduce((sum,p,k)=>sum+Math.hypot(p[0]-path[k][0],p[1]-path[k][1]),0);let acc=0;
 for(let k=1;k<path.length;k++){const d=Math.hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]);seg.push({a:acc,b:acc+d,p:path[k-1],q:path[k]});acc+=d;}
 for(let n=0;n<16;n++){let d=((elapsed*Math.min(1.2,.15+I*.28)+n/16)%1)*total;const z=seg.find(v=>d<=v.b)||seg[seg.length-1],f=(d-z.a)/(z.b-z.a||1);dot(z.p[0]+(z.q[0]-z.p[0])*f,z.p[1]+(z.q[1]-z.p[1])*f);}
 rr(55,455,890,66,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);
 t("Rобщ = R₁ + R₂ = "+Rt+" Ом",78,480,14,themeColor('--scene-ink','#54283b'),true);
 t("I = U/Rобщ = "+I.toFixed(2)+" А     ·     U = U₁ + U₂ = "+U.toFixed(2)+" В",78,505,13,themeColor('--scene-muted','#885d70'),true);
}
function drawPowerHeatRealistic(w,h){
 const heating=active==="heating",U=heating?values.Ih*values.Rh:values.Uw,R=heating?values.Rh:values.Rw,I=heating?values.Ih:U/R,P=U*I,Q=heating?I*I*R*values.th:0;
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const wire=(pts,color="#303b38",width=7)=>{ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1]));for(let k=1;k<pts.length;k++)ctx.lineTo(X(pts[k][0]),Y(pts[k][1]));ctx.strokeStyle=color;ctx.lineWidth=width*S;ctx.stroke();ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1])-1*S);for(let k=1;k<pts.length;k++)ctx.lineTo(X(pts[k][0]),Y(pts[k][1])-1*S);ctx.strokeStyle="#bd805b";ctx.lineWidth=1.5*S;ctx.stroke();ctx.restore();};
 const dot=(x,y)=>{ctx.beginPath();ctx.arc(X(x),Y(y),3.2*S,0,Math.PI*2);ctx.fillStyle="#f1ad42";ctx.fill();ctx.strokeStyle="#fff0c8";ctx.lineWidth=1*S;ctx.stroke();};
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(510));ctx.stroke();}for(let y=90;y<510;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 t(heating?"ЛАБОРАТОРНЫЙ СТЕНД · ТЕПЛОВОЕ ДЕЙСТВИЕ ТОКА":"ЛАБОРАТОРНЫЙ СТЕНД · МОЩНОСТЬ ЭЛЕКТРИЧЕСКОГО ТОКА",62,62,18,"#f4f2e8",true);
 if(!heating){
  // Closed series circuit with ammeter in series and voltmeter across the load.
  wire([[145,190],[220,190]]);wire([[300,190],[535,190]]);wire([[705,190],[855,190],[855,410],[145,410],[145,365]]);wire([[145,265],[145,190]]);
  ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=8*S;rr(215,145,90,90,12,"#303a35","#1f2924",2);ctx.restore();rr(223,153,74,57,8,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
  ctx.beginPath();ctx.arc(X(260),Y(184),X(20),Math.PI,Math.PI*2);ctx.strokeStyle="#6e786f";ctx.lineWidth=2*S;ctx.stroke();
  for(let k=0;k<=6;k++){const a=Math.PI+Math.PI*k/6;ctx.beginPath();ctx.moveTo(X(260+16*Math.cos(a)),Y(184+16*Math.sin(a)));ctx.lineTo(X(260+19*Math.cos(a)),Y(184+19*Math.sin(a)));ctx.stroke();}
  const an=Math.PI+Math.min(1,I/5)*Math.PI;ctx.beginPath();ctx.moveTo(X(260),Y(184));ctx.lineTo(X(260+14*Math.cos(an)),Y(184+14*Math.sin(an)));ctx.strokeStyle="#bd5748";ctx.lineWidth=2*S;ctx.stroke();
  t("A",254,192,13,themeColor('--scene-ink','#54283b'),true);t("АМПЕРМЕТР",225,229,10,"#f4f2e8",true);t(I.toFixed(2)+" А",237,247,11,themeColor('--scene-ink','#54283b'),true);
  // Load resistor with ceramic body and metallic terminals.
  ctx.save();ctx.shadowColor="rgba(30,35,30,.25)";ctx.shadowBlur=8*S;rr(535,166,170,48,12,"#d7c6a2","#826e4d",1.8);ctx.restore();
  const rg=ctx.createLinearGradient(0,Y(166),0,Y(214));rg.addColorStop(0,"#f5e7c9");rg.addColorStop(.5,"#d6bd91");rg.addColorStop(1,"#aa936d");rr(542,171,156,38,9,rg,"#9b815b",1);
  for(const x of [560,578,650,668]){ctx.fillStyle=x<600?"#79513c":"#b77a35";ctx.fillRect(X(x),Y(171),X(7),Y(38));}
  t("R",608,195,17,"#37423a",true);t(R+" Ом",590,239,13,"#49544a",true);
  // Voltmeter parallel to the load terminals.
  wire([[535,190],[535,125],[565,125]],themeColor('--scene-muted','#885d70'),3);wire([[705,190],[705,125],[675,125]],themeColor('--scene-muted','#885d70'),3);
  ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=8*S;rr(565,91,110,70,11,"#303a35","#1f2924",2);ctx.restore();rr(573,99,94,53,7,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
  ctx.beginPath();ctx.arc(X(620),Y(125),X(23),0,Math.PI*2);ctx.fillStyle="#fffdf3";ctx.fill();ctx.strokeStyle="#8d988d";ctx.lineWidth=1.5*S;ctx.stroke();
  for(let k=0;k<=6;k++){const a=Math.PI*.8+Math.PI*1.4*k/6;ctx.beginPath();ctx.moveTo(X(620+18*Math.cos(a)),Y(125+18*Math.sin(a)));ctx.lineTo(X(620+21*Math.cos(a)),Y(125+21*Math.sin(a)));ctx.strokeStyle="#6c786d";ctx.stroke();}
  const vn=Math.PI*1.15+Math.min(1,U/30)*Math.PI*.7;ctx.beginPath();ctx.moveTo(X(620),Y(125));ctx.lineTo(X(620+16*Math.cos(vn)),Y(125+16*Math.sin(vn)));ctx.strokeStyle="#bd5748";ctx.lineWidth=2*S;ctx.stroke();
  t("V",615,132,12,themeColor('--scene-ink','#54283b'),true);t("ВОЛЬТМЕТР",580,176,10,"#f4f2e8",true);t(U.toFixed(1)+" В",600,191,11,themeColor('--scene-ink','#54283b'),true);
  // Battery in the return leg.
  ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(125),Y(265));ctx.lineTo(X(165),Y(265));ctx.moveTo(X(133),Y(350));ctx.lineTo(X(157),Y(350));ctx.stroke();wire([[145,350],[145,365]]);
  t("+",105,272,15,"#a44b42",true);t("−",166,356,15,"#536b9a",true);t("ИСТОЧНИК",90,390,10,"#5a655b",true);
  const pts=[[145,190],[220,190],[300,190],[535,190],[705,190],[855,190],[855,410],[145,410],[145,365],[145,265],[145,190]],segments=[];let total=0;
  for(let k=1;k<pts.length;k++){const d=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);segments.push({a:total,b:total+d,p:pts[k-1],q:pts[k]});total+=d;}
  for(let n=0;n<16;n++){let d=((elapsed*Math.min(1.2,.15+I*.28)+n/16)%1)*total;const z=segments.find(v=>d<=v.b)||segments[segments.length-1],f=(d-z.a)/(z.b-z.a||1);dot(z.p[0]+(z.q[0]-z.p[0])*f,z.p[1]+(z.q[1]-z.p[1])*f);}
  rr(55,455,890,66,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);
  t("P = UI = U²/R = "+P.toFixed(2)+" Вт",78,481,15,themeColor('--scene-ink','#54283b'),true);t("I = "+I.toFixed(2)+" А     ·     U = "+U+" В     ·     R = "+R+" Ом",78,506,13,themeColor('--scene-muted','#885d70'),true);
 }else{
  const heatNorm=Math.min(1,Math.log1p(Q)/Math.log1p(5*5*20*60)),glow=.12+.7*heatNorm;
  // Closed circuit with an immersed heating element.
  wire([[145,190],[310,190]]);wire([[400,190],[520,190]]);wire([[720,190],[850,190],[850,410],[145,410],[145,365]]);wire([[145,265],[145,190]]);
  // Series ammeter on the upper lead.
  ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=8*S;rr(310,145,90,90,12,"#303a35","#1f2924",2);ctx.restore();
  rr(318,153,74,57,8,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
  ctx.beginPath();ctx.arc(X(355),Y(184),X(20),Math.PI,Math.PI*2);ctx.strokeStyle="#6e786f";ctx.lineWidth=2*S;ctx.stroke();
  for(let k=0;k<=6;k++){const a=Math.PI+Math.PI*k/6;ctx.beginPath();ctx.moveTo(X(355+16*Math.cos(a)),Y(184+16*Math.sin(a)));ctx.lineTo(X(355+19*Math.cos(a)),Y(184+19*Math.sin(a)));ctx.stroke();}
  const an=Math.PI+Math.min(1,I/5)*Math.PI;ctx.beginPath();ctx.moveTo(X(355),Y(184));ctx.lineTo(X(355+14*Math.cos(an)),Y(184+14*Math.sin(an)));ctx.strokeStyle="#bd5748";ctx.lineWidth=2*S;ctx.stroke();
  t("A",349,192,13,themeColor('--scene-ink','#54283b'),true);t("АМПЕРМЕТР",316,229,10,"#f4f2e8",true);t(I.toFixed(2)+" А",330,246,11,themeColor('--scene-ink','#54283b'),true);
  // Voltmeter connected in parallel across the heating element.
  wire([[520,190],[520,125],[565,125]],themeColor('--scene-muted','#885d70'),3);wire([[720,190],[720,125],[675,125]],themeColor('--scene-muted','#885d70'),3);
  ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=8*S;rr(565,91,110,70,11,"#303a35","#1f2924",2);ctx.restore();
  rr(573,99,94,53,7,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
  ctx.beginPath();ctx.arc(X(620),Y(125),X(23),0,Math.PI*2);ctx.fillStyle="#fffdf3";ctx.fill();ctx.strokeStyle="#8d988d";ctx.lineWidth=1.5*S;ctx.stroke();
  for(let k=0;k<=6;k++){const a=Math.PI*.8+Math.PI*1.4*k/6;ctx.beginPath();ctx.moveTo(X(620+18*Math.cos(a)),Y(125+18*Math.sin(a)));ctx.lineTo(X(620+21*Math.cos(a)),Y(125+21*Math.sin(a)));ctx.strokeStyle="#6c786d";ctx.stroke();}
  const vn=Math.PI*1.15+Math.min(1,U/100)*Math.PI*.7;ctx.beginPath();ctx.moveTo(X(620),Y(125));ctx.lineTo(X(620+16*Math.cos(vn)),Y(125+16*Math.sin(vn)));ctx.strokeStyle="#bd5748";ctx.lineWidth=2*S;ctx.stroke();
  t("V",615,132,12,themeColor('--scene-ink','#54283b'),true);t("ВОЛЬТМЕТР",580,176,10,"#f4f2e8",true);t(U.toFixed(1)+" В",600,191,11,themeColor('--scene-ink','#54283b'),true);
  // Immersion vessel: glass outline, water level and a coil whose glow follows Q.
  ctx.save();ctx.shadowColor="rgba(40,55,50,.18)";ctx.shadowBlur=10*S;rr(500,205,245,245,18,"rgba(255,255,255,.28)","#81958e",2);ctx.restore();
  const water=ctx.createLinearGradient(0,Y(270),0,Y(435));water.addColorStop(0,"rgba(120,190,205,.38)");water.addColorStop(1,"rgba(52,119,145,.56)");rr(510,278,225,162,12,water,"rgba(77,139,157,.55)",1);
  // Heating coil, with a warm halo and multiple visible turns.
  ctx.save();ctx.shadowColor="rgba(240,95,35,"+glow+")";ctx.shadowBlur=(8+28*heatNorm)*S;ctx.strokeStyle="#b84d2d";ctx.lineWidth=6*S;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(X(545),Y(345));for(let k=0;k<=8;k++){const xx=545+k*22,yy=345+(k%2===0?-22:22);ctx.lineTo(X(xx),Y(yy));}ctx.stroke();ctx.restore();
  ctx.strokeStyle="#e9a15c";ctx.lineWidth=2*S;ctx.beginPath();ctx.moveTo(X(545),Y(345));for(let k=0;k<=8;k++){const xx=545+k*22,yy=345+(k%2===0?-22:22);ctx.lineTo(X(xx),Y(yy));}ctx.stroke();
  // Bubbles rise more actively as the thermal energy increases.
  for(let k=0;k<Math.round(3+heatNorm*12);k++){const bx=535+(k*37%185),by=420-((elapsed*(12+heatNorm*30)+k*29)%135);ctx.beginPath();ctx.arc(X(bx),Y(by),X(2+(k%3)),0,Math.PI*2);ctx.strokeStyle="rgba(255,255,255,"+(.35+.5*heatNorm)+")";ctx.lineWidth=1.5*S;ctx.stroke();}
  // Temperature indicator and digital timer readout.
  rr(770,235,125,155,12,"#303a35","#1f2924",2);rr(780,245,105,48,7,themeColor('--scene-panel','#fffafd'),"#8d9a8b",1);
  t("НАГРЕВ",795,263,11,themeColor('--scene-ink','#54283b'),true);t((20+heatNorm*80).toFixed(0)+" °C",793,283,18,"#9a4f30",true);
  t("Q = "+Q.toFixed(1)+" Дж",785,325,13,"#f4f2e8",true);t("t = "+values.th+" с",785,348,12,"#d4dfd1",true);
  // Source on the lower return leg; the ammeter is in series on the upper lead.
  ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(125),Y(265));ctx.lineTo(X(165),Y(265));ctx.moveTo(X(133),Y(350));ctx.lineTo(X(157),Y(350));ctx.stroke();wire([[145,350],[145,365]]);
  t("+",105,272,15,"#a44b42",true);t("−",166,356,15,"#536b9a",true);t("ИСТОЧНИК",90,390,10,"#5a655b",true);
  // Leads from the circuit to the immersed heater terminals.
  wire([[520,190],[520,323],[545,323]],"#303b38",6);wire([[721,323],[720,190]],"#303b38",6);
  // Current particles move through the full loop.
  const pts=[[145,190],[310,190],[400,190],[520,190],[520,323],[545,323],[721,323],[720,190],[850,190],[850,410],[145,410],[145,365],[145,265],[145,190]],segments=[];let total=0;
  for(let k=1;k<pts.length;k++){const d=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);segments.push({a:total,b:total+d,p:pts[k-1],q:pts[k]});total+=d;}
  for(let n=0;n<16;n++){let d=((elapsed*Math.min(1.2,.15+I*.28)+n/16)%1)*total;const z=segments.find(v=>d<=v.b)||segments[segments.length-1],f=(d-z.a)/(z.b-z.a||1);dot(z.p[0]+(z.q[0]-z.p[0])*f,z.p[1]+(z.q[1]-z.p[1])*f);}
  rr(55,455,890,66,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);
  t("Q = I²Rt = "+Q.toFixed(1)+" Дж",78,481,15,themeColor('--scene-ink','#54283b'),true);t("I = "+I+" А     ·     R = "+R+" Ом     ·     t = "+values.th+" с",78,506,13,themeColor('--scene-muted','#885d70'),true);
 }
}
function drawElectric(w,h){
 if(active==='power'||active==='heating'){drawPowerHeatRealistic(w,h);return;}
 if(active==='series'){drawSeriesRealistic(w,h);return;}
 if(active==='parallel'){drawParallelRealistic(w,h);return;}
 grid(w,h);const cx=w*.5,cy=h*.52,left=w*.18,right=w*.82,top=h*.25,bottom=h*.75;
 if(active==='ohm'){drawOhm(w,h);return;}
 const battery=()=>{ctx.strokeStyle='#39413b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(left,cy-24);ctx.lineTo(left,cy+24);ctx.moveTo(left-15,cy-12);ctx.lineTo(left+15,cy-12);ctx.moveTo(left-9,cy+12);ctx.lineTo(left+9,cy+12);ctx.stroke();};
 const loopDots=(speed)=>{for(let i=0;i<8;i++){const q=(elapsed*speed+i/8)%1;let x,y;if(q<.25){x=left+(right-left)*q*4;y=top;}else if(q<.5){x=right;y=top+(bottom-top)*(q-.25)*4;}else if(q<.75){x=right-(right-left)*(q-.5)*4;y=bottom;}else{x=left;y=bottom-(bottom-top)*(q-.75)*4;}ctx.fillStyle=themeColor('--ui-accent','#d96f9b');ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();}};
 const wire=(points)=>{ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.stroke();};
 const resistor=(x,y,label,val)=>{ctx.fillStyle='#f6c46b';ctx.strokeStyle='#9d6c23';ctx.lineWidth=2;ctx.fillRect(x-32,y-14,64,28);ctx.strokeRect(x-32,y-14,64,28);text(label+' '+val+' Ом',x-45,y-26,12,'#7d571b',true);};
 if(active==='series'||active==='parallel'){
  const r1=active==='series'?values.R1s:values.R1p,r2=active==='series'?values.R2s:values.R2p,U=active==='series'?values.Us:values.Up;
  if(active==='series'){
   wire([[left,top],[right,top],[right,bottom],[left,bottom],[left,top]]);battery();const seriesI=U/(r1+r2);loopDots(Math.min(1,seriesI*.55));
   resistor(cx-55,top,'R₁',r1);resistor(cx+55,top,'R₂',r2);
  }else{
   const bx1=cx-58,bx2=cx+58,half=17;
   // Two common rails and two real resistor branches. There is deliberately
   // no wire joining the rails on the far right (that would short the circuit).
   wire([[left,top],[right,top]]);
   wire([[right,bottom],[left,bottom]]);
   wire([[left,top],[left,cy-24]]);
   wire([[left,cy+24],[left,bottom]]);
   battery();
   for(const bx of [bx1,bx2]){
    wire([[bx,top],[bx,cy-half]]);
    wire([[bx,cy+half],[bx,bottom]]);
   }
   resistor(bx1,cy,'R₁',r1);resistor(bx2,cy,'R₂',r2);
   // Moving charge markers follow each complete branch, including through
   // the resistor body, then return along the lower rail to the source.
   const drawBranchDots=(bx,phase,current)=>{if(current<=0)return;
    const pts=[[left,top],[bx,top],[bx,bottom],[left,bottom],[left,top]];
    const lengths=[];let total=0;
    for(let k=1;k<pts.length;k++){const d=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);lengths.push(d);total+=d;}
    for(let n=0;n<5;n++){
     let d=((elapsed*Math.min(1,current*.55)+phase+n/5)%1)*total,x=pts[0][0],y=pts[0][1];
     for(let k=0;k<lengths.length;k++){
      if(d<=lengths[k]){const t=lengths[k]?d/lengths[k]:0;x=pts[k][0]+(pts[k+1][0]-pts[k][0])*t;y=pts[k][1]+(pts[k+1][1]-pts[k][1])*t;break;}
      d-=lengths[k];
     }
     ctx.fillStyle=themeColor('--ui-accent','#d96f9b');ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fill();
    }
   };
   drawBranchDots(bx1,0,U/r1);drawBranchDots(bx2,.18,U/r2);
   text('I = I₁ + I₂',cx-42,bottom+34,12,themeColor('--ui-accent','#d96f9b'),true);
  }
  text('Источник U = '+U+' В',w*.06,h*.12,14,themeColor('--ui-accent-strong','#a94370'),true);
  text(active==='series'?'Последовательно: ток одинаков':'Параллельно: ток разделяется по двум ветвям и проходит через R₁ и R₂',w*.06,h*.92,12);
  return;
 }
 const isPower=active==='power',U=isPower?values.Uw:values.Ih*values.Rh,loadR=isPower?values.Rw:values.Rh,I=isPower?values.Uw/values.Rw:values.Ih;
 wire([[left,top],[cx-40,top],[cx+40,top],[right,top],[right,bottom],[left,bottom],[left,top]]);
 battery();resistor(cx,top,isPower?'R нагрузка':'R нагревателя',loadR);loopDots(Math.min(1,I*.35));
 if(!isPower){const heat=values.Ih**2*values.Rh*values.th,heatNorm=Math.min(1,Math.log1p(heat)/Math.log1p(5**2*20*60));ctx.fillStyle='rgba(245,115,42,'+(0.08+heatNorm*.52)+')';ctx.beginPath();ctx.arc(cx,top,35+heatNorm*30,0,Math.PI*2);ctx.fill();}
 text(isPower?'U = '+values.Uw+' В · R = '+values.Rw+' Ом':'I = '+values.Ih+' А · R = '+values.Rh+' Ом',w*.06,h*.12,14,themeColor('--ui-accent-strong','#a94370'),true);
 text(isPower?'P = '+(values.Uw*I).toFixed(2)+' Вт':'Q = '+(values.Ih**2*values.Rh*values.th).toFixed(1)+' Дж',w*.06,h*.18,15,'#b77a28',true);
 text(isPower?'P = UI = U²/R':'Q = I²Rt; t = '+values.th+' с',w*.06,h*.92,12);
}function drawElectroBench(w,h){
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(510));ctx.stroke();}for(let y=90;y<510;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 const sphere=(x,y,r,q)=>{
  const positive=q>0,base=q===0?"#929b96":positive?"#c94e45":"#4f78b8";
  const g=ctx.createRadialGradient(X(x-r*.35),Y(y-r*.42),X(2),X(x),Y(y),X(r));g.addColorStop(0,"#ffffff");g.addColorStop(.18,positive?"#f5a49a":q===0?"#dce0db":"#b9d4f1");g.addColorStop(.58,base);g.addColorStop(1,positive?"#702f32":q===0?"#46534d":"#203e68");
  ctx.save();ctx.shadowColor="rgba(30,40,35,.28)";ctx.shadowBlur=12*S;ctx.shadowOffsetY=5*S;ctx.beginPath();ctx.arc(X(x),Y(y),X(r),0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=positive?"#873a35":q===0?"#59655e":"#345b8b";ctx.lineWidth=2*S;ctx.stroke();ctx.restore();
  ctx.beginPath();ctx.ellipse(X(x-r*.28),Y(y-r*.34),X(r*.22),Y(r*.11),-.5,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,.55)";ctx.fill();
  t(q>0?"+":q<0?"−":"0",x-8,y+8,23,"#fff",true);
 };
 if(active==="electroCharges"){
  const q1=values.q1,q2=values.q2,r=values.rq,sep=Math.max(110,Math.min(390,85+r*24)),x1=500-sep/2,x2=500+sep/2,y=270;
  t("ЛАБОРАТОРИЯ ЭЛЕКТРОСТАТИКИ · ВЗАИМОДЕЙСТВИЕ ЗАРЯДОВ",62,62,18,"#f4f2e8",true);
  // Insulating supports and metallic contact stems.
  for(const x of [x1,x2]){rr(x-32,372,64,16,6,"#8d9690","#65716a",1);rr(x-8,322,16,52,5,"#b8c0b9","#7c8980",1);ctx.beginPath();ctx.ellipse(X(x),Y(388),X(42),Y(9),0,0,Math.PI*2);ctx.fillStyle="rgba(70,80,73,.12)";ctx.fill();}
  sphere(x1,y,Math.max(25,Math.min(38,25+Math.abs(q1)*2)),q1);sphere(x2,y,Math.max(25,Math.min(38,25+Math.abs(q2)*2)),q2);
  t("q₁ = "+q1.toFixed(1)+" мкКл",x1-55,190,14,"#9c4a40",true);t("q₂ = "+q2.toFixed(1)+" мкКл",x2-55,190,14,"#416fae",true);
  ctx.strokeStyle="#79857c";ctx.lineWidth=1.5*S;ctx.setLineDash([6*S,5*S]);ctx.beginPath();ctx.moveTo(X(x1),Y(330));ctx.lineTo(X(x2),Y(330));ctx.stroke();ctx.setLineDash([]);
  t("r = "+r.toFixed(1)+" см",500-34,355,13,themeColor('--scene-muted','#885d70'),true);
  const same=q1*q2>0,opposite=q1*q2<0,force=8.99e9*Math.abs(q1*1e-6*q2*1e-6)/Math.pow(r/100,2);
  if(q1*q2!==0){const dir=same?1:-1;const len=55+Math.min(80,force*.04);ctx.save();ctx.lineWidth=4*S;ctx.strokeStyle="#d18b2b";ctx.beginPath();ctx.moveTo(X(x1+(same?1:-1)*36),Y(y));ctx.lineTo(X(x1+(same?1:-1)*len),Y(y));ctx.stroke();ctx.beginPath();ctx.moveTo(X(x2+(same?-1:1)*36),Y(y));ctx.lineTo(X(x2+(same?-1:1)*len),Y(y));ctx.stroke();ctx.restore();t("F = "+force.toFixed(3)+" Н",420,435,15,"#a76c22",true);t(same?"Отталкивание":"Притяжение",440,462,14,"#a76c22",true);}
  else t("Один из зарядов равен нулю: сила взаимодействия равна нулю",300,440,13,themeColor('--scene-muted','#885d70'),true);
  rr(55,478,890,42,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("Закон Кулона: F = k · |q₁q₂| / r²",78,505,15,themeColor('--scene-ink','#54283b'),true);
 }else{
  const q=values.qE,r=values.rE,sign=q>=0?1:-1,cx=500,cy=280,rad=42+Math.min(25,r*1.5);
  t("ЛАБОРАТОРИЯ ЭЛЕКТРОСТАТИКИ · ЭЛЕКТРИЧЕСКОЕ ПОЛЕ",62,62,18,"#f4f2e8",true);
  // Field-line directions and density respond to charge magnitude and sign.
  if(q!==0){
   const count=Math.max(8,Math.min(24,Math.round(8+Math.abs(q)*3)));
   ctx.save();ctx.strokeStyle=q>0?"rgba(199,75,65,.72)":"rgba(77,126,190,.78)";ctx.lineWidth=2*S;
   for(let k=0;k<count;k++){const a=2*Math.PI*k/count;const ex=cx+Math.cos(a)*235,ey=cy+Math.sin(a)*165;
    ctx.beginPath();ctx.moveTo(X(cx+Math.cos(a)*rad),Y(cy+Math.sin(a)*rad));ctx.bezierCurveTo(X(cx+Math.cos(a)*95-Math.sin(a)*25),Y(cy+Math.sin(a)*75+Math.cos(a)*20),X(cx+Math.cos(a)*175),Y(cy+Math.sin(a)*125),X(ex),Y(ey));ctx.stroke();
    const p=.73,px=cx+Math.cos(a)*(rad+(235-rad)*p),py=cy+Math.sin(a)*(rad+(165-rad)*p);
    const tangent=sign;const dx=Math.cos(a)*tangent,dy=Math.sin(a)*tangent;
    ctx.beginPath();ctx.moveTo(X(px-7*dx+5*dy),Y(py-7*dy-5*dx));ctx.lineTo(X(px+7*dx),Y(py+7*dy));ctx.lineTo(X(px-7*dx-5*dy),Y(py-7*dy+5*dx));ctx.stroke();
   }ctx.restore();
  }
  sphere(cx,cy,Math.max(28,Math.min(48,28+Math.abs(q)*2)),q);
  // A small probe point marks the observation distance.
  const probeX=cx+Math.max(95,Math.min(240,r*22)),probeY=cy;
  ctx.beginPath();ctx.arc(X(probeX),Y(probeY),X(9),0,Math.PI*2);ctx.fillStyle="#e0a12c";ctx.fill();ctx.strokeStyle="#fff4d8";ctx.lineWidth=2*S;ctx.stroke();
  t("Пробный заряд",probeX-40,cy+32,11,"#8b682d",true);
  const E=8.99e9*Math.abs(q*1e-6)/Math.pow(r/100,2);
  t("Q = "+q.toFixed(1)+" мкКл",75,145,14,themeColor('--scene-ink','#54283b'),true);t("r = "+r.toFixed(1)+" см",75,171,13,themeColor('--scene-muted','#885d70'));
  t("E = "+E.toExponential(3)+" Н/Кл",75,197,14,"#a76c22",true);
  t(q===0?"Заряд отсутствует — поле равно нулю":q>0?"Линии поля направлены от положительного заряда":"Линии поля направлены к отрицательному заряду",260,455,13,themeColor('--scene-ink','#54283b'),true);
  rr(55,478,890,42,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("E = k · |Q| / r²     ·     направление зависит от знака Q",78,505,14,themeColor('--scene-ink','#54283b'),true);
 }
}
function drawPlateBench(w,h){
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const wire=(pts,color="#303b38",width=7)=>{ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1]));for(let k=1;k<pts.length;k++)ctx.lineTo(X(pts[k][0]),Y(pts[k][1]));ctx.strokeStyle=color;ctx.lineWidth=width*S;ctx.stroke();ctx.restore();};
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(510));ctx.stroke();}for(let y=90;y<510;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 const cap=active==="capacitor",U=cap?values.Ucap:values.Vpl,d=cap?Math.max(1,100/Math.max(1,values.Ccap)):values.dpl,C=cap?values.Ccap:0,spacing=Math.max(70,Math.min(190,d*7)),left=420-spacing/2,right=420+spacing/2,top=175,bottom=385;
 t(cap?"ЛАБОРАТОРНЫЙ СТЕНД · КОНДЕНСАТОР":"ЛАБОРАТОРНЫЙ СТЕНД · ПОЛЕ МЕЖДУ ПЛАСТИНАМИ",62,62,18,"#f4f2e8",true);
 // Insulated support frame and two metal plates.
 rr(left-34,top-18,spacing+68,246,14,"rgba(255,255,255,.25)","#9eaaa0",1.5);
 const metal=ctx.createLinearGradient(X(left-8),0,X(left+8),0);metal.addColorStop(0,"#7e8581");metal.addColorStop(.35,"#f3f3e9");metal.addColorStop(.7,"#aab2ae");metal.addColorStop(1,"#626d68");
 rr(left-9,top,18,bottom-top,4,metal,"#67746e",1.5);rr(right-9,top,18,bottom-top,4,metal,"#67746e",1.5);
 // Dielectric/air gap visualization.
 const gap=ctx.createLinearGradient(X(left),0,X(right),0);gap.addColorStop(0,"rgba(242,190,90,.06)");gap.addColorStop(.5,"rgba(242,190,90,.2)");gap.addColorStop(1,"rgba(242,190,90,.06)");rr(left+10,top+8,Math.max(8,spacing-20),bottom-top-16,4,gap,"rgba(180,151,93,.25)",1);
 // Plate terminals and connecting leads.
 wire([[left,top],[left,125],[left-95,125]],"#303b38",6);wire([[right,top],[right,125],[right+95,125]],"#303b38",6);
 rr(left-128,103,66,44,6,"#303a35","#1f2924",1.5);t("+",left-105,132,17,"#e9b5a5",true);
 rr(right+62,103,66,44,6,"#303a35","#1f2924",1.5);t("−",right+85,132,17,"#d4dfd1",true);
 // Field arrows between plates, their number/opacity respond to field strength.
 const E=U/(cap?Math.max(.01,d):values.dpl),count=Math.max(3,Math.min(11,Math.round(U/8))),alpha=.25+Math.min(.7,E/100);
 ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle="#d49a35";ctx.lineWidth=2*S;
 for(let k=0;k<count;k++){const yy=top+24+k*(bottom-top-48)/Math.max(1,count-1);const x1=left+14,x2=right-14;ctx.beginPath();ctx.moveTo(X(x1),Y(yy));ctx.lineTo(X(x2-8),Y(yy));ctx.stroke();ctx.beginPath();ctx.moveTo(X(x2-15),Y(yy-5));ctx.lineTo(X(x2-7),Y(yy));ctx.lineTo(X(x2-15),Y(yy+5));ctx.stroke();}
 ctx.restore();
 // Surface charges distributed over the plates; density responds to C and U.
 const chargeCount=cap?Math.max(4,Math.min(24,Math.round(C/4))):Math.max(4,Math.min(20,Math.round(U/5)));
 for(let k=0;k<chargeCount;k++){const yy=top+16+(k%Math.max(1,Math.floor((bottom-top-32)/12)))*12;const xx=left-14+(Math.floor(k/Math.max(1,Math.floor((bottom-top-32)/12)))%2)*0;ctx.beginPath();ctx.arc(X(left-15),Y(yy),3.2*S,0,Math.PI*2);ctx.fillStyle="#d64e43";ctx.fill();ctx.beginPath();ctx.arc(X(right+15),Y(yy),3.2*S,0,Math.PI*2);ctx.fillStyle="#4f78b8";ctx.fill();}
 // Adjustable gap marker.
 ctx.strokeStyle="#7e8b81";ctx.lineWidth=1.5*S;ctx.setLineDash([5*S,4*S]);ctx.beginPath();ctx.moveTo(X(left),Y(415));ctx.lineTo(X(right),Y(415));ctx.stroke();ctx.setLineDash([]);
 t("d = "+(cap?d.toFixed(1):values.dpl)+" см",420-34,440,13,themeColor('--scene-muted','#885d70'),true);
 if(cap){
  const q=C*U,W=.5*C*1e-6*U*U;
  t("C = "+C+" мкФ · U = "+U+" В",690,190,14,themeColor('--scene-ink','#54283b'),true);
  t("Q = "+q.toFixed(1)+" мкКл",690,222,14,"#9b6330",true);
  t("W = "+W.toFixed(3)+" Дж",690,254,14,"#9b6330",true);
  t("Запас энергии",690,288,12,themeColor('--scene-muted','#885d70'));
  const bar=Math.min(170,W/.06*170);rr(690,305,170,15,7,"#d5d9d0","#9ca69b",1);rr(690,305,bar,15,7,"#d49a35",null,0);
  rr(55,478,890,42,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("Q = CU     ·     W = CU²/2",78,505,15,themeColor('--scene-ink','#54283b'),true);
 }else{
  const field=values.Vpl/values.dpl;
  t("U = "+U+" В",690,190,15,themeColor('--scene-ink','#54283b'),true);t("E = U/d = "+field.toFixed(2)+" В/см",690,224,14,"#9b6330",true);
  t("Направление поля",690,265,12,themeColor('--scene-muted','#885d70'));t("от «+» к «−»",690,289,14,"#9b6330",true);
  rr(55,478,890,42,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("Между параллельными пластинами поле приблизительно однородное",78,505,14,themeColor('--scene-ink','#54283b'),true);
 }
}
function drawMagneticBench(w,h){
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(510));ctx.stroke();}for(let y=90;y<510;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 if(active==="magWire"){
  const I=values.Iw,r=values.rw,rad=42+r*9,field=2e-7*I/(r/100);
  t("ЛАБОРАТОРНЫЙ СТЕНД · ПОЛЕ ПРЯМОГО ПРОВОДНИКА",62,62,18,"#f4f2e8",true);
  // Copper conductor rises through a marked observation plane.
  const cx=490,cy=280;
  rr(210,160,560,270,18,"rgba(255,255,255,.28)","#9eaaa0",1.5);
  ctx.save();ctx.shadowColor="rgba(30,35,30,.25)";ctx.shadowBlur=10*S;ctx.beginPath();ctx.ellipse(X(cx),Y(cy),X(30),Y(30),0,0,Math.PI*2);ctx.fillStyle="#a65c39";ctx.fill();ctx.strokeStyle="#74432f";ctx.lineWidth=2*S;ctx.stroke();ctx.restore();
  const copper=ctx.createLinearGradient(X(cx-15),0,X(cx+15),0);copper.addColorStop(0,"#6e3928");copper.addColorStop(.3,"#f0b27a");copper.addColorStop(.6,"#b86a42");copper.addColorStop(1,"#6e3928");rr(cx-15,130,30,300,8,copper,"#74432f",1.5);
  ctx.beginPath();ctx.ellipse(X(cx),Y(130),X(15),Y(6),0,0,Math.PI*2);ctx.fillStyle="#e4a06b";ctx.fill();ctx.strokeStyle="#74432f";ctx.stroke();
  t(I>=0?"I ↑":"I ↓",cx+28,145,13,"#9c4a32",true);
  // Concentric magnetic-field lines with perspective; density follows current.
  const rings=Math.max(2,Math.min(8,Math.round(Math.abs(I)*.8)));
  for(let k=1;k<=rings;k++){const rx=rad*.42+k*19,ry=rx*.48;ctx.beginPath();ctx.ellipse(X(cx),Y(cy),X(rx),Y(ry),0,0,Math.PI*2);ctx.strokeStyle="rgba(190,83,56,"+(.3+.07*k)+")";ctx.lineWidth=(1+Math.abs(I)*.12)*S;ctx.stroke();const a=elapsed*.7+k*.6,px=cx+Math.cos(a)*rx,py=cy+Math.sin(a)*ry;ctx.beginPath();ctx.arc(X(px),Y(py),3*S,0,Math.PI*2);ctx.fillStyle="#d66b45";ctx.fill();}
  // A compass needle responds to the local field direction.
  rr(735,210,90,90,14,"#d4d8cf","#87948a",1.5);ctx.beginPath();ctx.arc(X(780),Y(255),X(31),0,Math.PI*2);ctx.fillStyle="#f5f2e6";ctx.fill();ctx.strokeStyle="#89948a";ctx.stroke();
  const a=I>=0?Math.PI/2:-Math.PI/2;ctx.save();ctx.translate(X(780),Y(255));ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-Y(23));ctx.lineTo(X(7),0);ctx.lineTo(0,Y(23));ctx.lineTo(-X(7),0);ctx.closePath();ctx.fillStyle="#c84e43";ctx.fill();ctx.restore();
  t("КОМПАС",751,320,10,"#59675d",true);
  t("I = "+I.toFixed(1)+" А",80,160,15,themeColor('--scene-ink','#54283b'),true);t("r = "+r.toFixed(1)+" см",80,188,14,themeColor('--scene-muted','#885d70'));
  t("B = "+field.toExponential(3)+" Тл",80,216,14,"#9b6330",true);
  t("Линии магнитного поля охватывают проводник концентрическими окружностями",170,465,13,themeColor('--scene-ink','#54283b'),true);
  rr(55,488,890,30,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("Направление B определяется правилом правой руки",78,509,13,themeColor('--scene-ink','#54283b'),true);
 }else if(active==="magCurrents"){
  const I1=values.Ic1,I2=values.Ic2,same=values.dirC===0,d=values.dc,sep=100+d*12,cy=280,x1=500-sep/2,x2=500+sep/2,FperL=2e-7*I1*I2/(d/100);
  t("ЛАБОРАТОРНЫЙ СТЕНД · ВЗАИМОДЕЙСТВИЕ ТОКОВ",62,62,18,"#f4f2e8",true);
  // Two parallel copper conductors rise through the observation plane.
  for(const x of [x1,x2]){
   const g=ctx.createLinearGradient(X(x-18),0,X(x+18),0);g.addColorStop(0,"#713d2d");g.addColorStop(.3,"#e7a16d");g.addColorStop(.6,"#b86a42");g.addColorStop(1,"#713d2d");
   rr(x-17,145,34,270,9,g,"#74432f",1.5);
   ctx.beginPath();ctx.ellipse(X(x),Y(145),X(17),Y(7),0,0,Math.PI*2);ctx.fillStyle="#e9b181";ctx.fill();ctx.strokeStyle="#74432f";ctx.stroke();
  }
  // Current direction markers and magnetic field rings.
  const currentMark=(x,up)=>{ctx.beginPath();ctx.arc(X(x),Y(245),X(18),0,Math.PI*2);ctx.fillStyle="#f5f2e6";ctx.fill();ctx.strokeStyle="#59675d";ctx.lineWidth=1.5*S;ctx.stroke();if(up){ctx.beginPath();ctx.arc(X(x),Y(245),X(5),0,Math.PI*2);ctx.fillStyle="#c64f43";ctx.fill();}else{ctx.strokeStyle="#c64f43";ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(x-7),Y(238));ctx.lineTo(X(x+7),Y(252));ctx.moveTo(X(x-7),Y(252));ctx.lineTo(X(x+7),Y(238));ctx.stroke();}};
  currentMark(x1,true);currentMark(x2,same);
  for(const [x,amp] of [[x1,I1],[x2,I2]]){for(let k=1;k<=3;k++){ctx.beginPath();ctx.ellipse(X(x),Y(cy),X(18+k*15),Y(35+k*15),0,0,Math.PI*2);ctx.strokeStyle="rgba(75,138,160,"+(.25+k*.12)+")";ctx.lineWidth=1.5*S;ctx.stroke();}t("I = "+amp.toFixed(1)+" А",x-40,435,13,themeColor('--scene-ink','#54283b'),true);}
  // Magnetic force directions: same current directions attract, opposite repel.
  const force=same?1:-1,flen=Math.min(75,12+Math.abs(FperL)*1e5);
  ctx.strokeStyle="#d49a35";ctx.lineWidth=4*S;
  for(const [x,dir] of [[x1,force],[x2,-force]]){ctx.beginPath();ctx.moveTo(X(x),Y(330));ctx.lineTo(X(x+dir*flen),Y(330));ctx.stroke();ctx.beginPath();ctx.moveTo(X(x+dir*flen-8*dir),Y(323));ctx.lineTo(X(x+dir*flen),Y(330));ctx.lineTo(X(x+dir*flen-8*dir),Y(337));ctx.stroke();}
  t("d = "+d.toFixed(1)+" см",435,170,14,themeColor('--scene-muted','#885d70'),true);
  t("F/L = "+Math.abs(FperL).toExponential(3)+" Н/м",390,465,14,"#9b6330",true);
  t(same?"Токи одного направления — проводники притягиваются":"Токи противоположных направлений — проводники отталкиваются",210,490,12,themeColor('--scene-ink','#54283b'),true);
  rr(55,510,890,15,5,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("F/L = μ₀I₁I₂/(2πd)",78,522,12,themeColor('--scene-ink','#54283b'),true);
 }else{
  const N=values.Ncoil,I=values.Icoil,Lcm=values.Lcoil,L=Lcm/100,n=N/L,B=4*Math.PI*1e-7*n*I,sign=I>=0?1:-1;
  t("ЛАБОРАТОРНЫЙ СТЕНД · КАТУШКА С ТОКОМ",62,62,18,"#f4f2e8",true);
  const coilSpan=260+Lcm/50*220,x1=500-coilSpan/2,x2=500+coilSpan/2,cy=285,rx=24,ry=82,turns=Math.max(5,Math.min(42,Math.round(N/5)));
  // Ceramic former and dark iron core.
  ctx.save();ctx.shadowColor="rgba(30,35,30,.22)";ctx.shadowBlur=10*S;rr(x1,cy-ry*.55,x2-x1,ry*1.1,18,"#65716b","#3e4b45",1.5);ctx.restore();
  const core=ctx.createLinearGradient(0,Y(cy-ry*.5),0,Y(cy+ry*.5));core.addColorStop(0,"#aeb7b1");core.addColorStop(.5,"#5b6861");core.addColorStop(1,"#9ca8a1");rr(x1+15,cy-ry*.35,x2-x1-30,ry*.7,10,core,"#48554e",1);
  // Separate copper turns, each drawn as an ellipse with highlight and shadow.
  for(let k=0;k<turns;k++){const x=x1+20+(x2-x1-40)*k/Math.max(1,turns-1);ctx.beginPath();ctx.ellipse(X(x),Y(cy),X(rx),Y(ry),0,0,Math.PI*2);ctx.strokeStyle="#713d2d";ctx.lineWidth=6*S;ctx.stroke();ctx.beginPath();ctx.ellipse(X(x-1),Y(cy-2),X(rx-2),Y(ry-2),0,0,Math.PI*2);ctx.strokeStyle="#d88a55";ctx.lineWidth=3*S;ctx.stroke();if(I!==0&&k%Math.max(1,Math.floor(turns/12))===0){const phase=elapsed*1.5+k*.2;const px=x+Math.cos(phase)*rx,py=cy+Math.sin(phase)*ry;ctx.beginPath();ctx.arc(X(px),Y(py),3*S,0,Math.PI*2);ctx.fillStyle="#ffe0a2";ctx.fill();}}
  // Magnetic field inside the solenoid; arrows reverse when current reverses.
  const bNorm=Math.min(1,Math.abs(B)/.01),rows=Math.max(2,Math.min(7,Math.round(2+7*bNorm)));
  for(let k=0;k<rows;k++){const yy=cy+(k-(rows-1)/2)*Math.min(18,ry*.22);ctx.save();ctx.globalAlpha=.35+.6*bNorm;ctx.strokeStyle="#4b8aa0";ctx.lineWidth=2*S;ctx.beginPath();ctx.moveTo(X(x1+45),Y(yy));ctx.lineTo(X(x2-45),Y(yy));ctx.stroke();const ax=sign>0?x2-60:x1+60,dir=sign>0?1:-1;ctx.beginPath();ctx.moveTo(X(ax-dir*10),Y(yy-5));ctx.lineTo(X(ax),Y(yy));ctx.lineTo(X(ax-dir*10),Y(yy+5));ctx.stroke();ctx.restore();}
  // End labels and a compass to show the polarity.
  t(I===0?"—":I>0?"S":"N",x1-25,cy+6,19,"#416fae",true);t(I===0?"—":I>0?"N":"S",x2+8,cy+6,19,"#c14d42",true);
  rr(785,220,105,105,14,"#d4d8cf","#87948a",1.5);ctx.beginPath();ctx.arc(X(837),Y(272),X(37),0,Math.PI*2);ctx.fillStyle="#f5f2e6";ctx.fill();ctx.strokeStyle="#89948a";ctx.stroke();
  ctx.save();ctx.translate(X(837),Y(272));ctx.rotate(I>=0?0:Math.PI);ctx.beginPath();ctx.moveTo(0,-Y(28));ctx.lineTo(X(8),0);ctx.lineTo(0,Y(28));ctx.lineTo(-X(8),0);ctx.closePath();ctx.fillStyle="#c84e43";ctx.fill();ctx.restore();t("КОМПАС",808,342,10,"#59675d",true);
  t("N = "+N+" витков",75,155,14,themeColor('--scene-ink','#54283b'),true);t("I = "+I.toFixed(1)+" А",75,182,14,themeColor('--scene-muted','#885d70'));t("l = "+Lcm+" см",75,209,14,themeColor('--scene-muted','#885d70'));
  t("B = "+Math.abs(B).toExponential(3)+" Тл",75,239,14,"#9b6330",true);
  t("Изменение числа витков, тока и длины меняет поле катушки",250,455,13,themeColor('--scene-ink','#54283b'),true);
  rr(55,488,890,30,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("Правило правой руки определяет направление поля и полюса катушки",78,509,13,themeColor('--scene-ink','#54283b'),true);
 }
}
function drawMagneticForceBench(w,h){
 const amp=active==="magAmpere",sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(510));ctx.stroke();}for(let y=90;y<510;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 const q=amp?values.Ia:values.qL,v=amp?values.Ia:values.vL,B=amp?values.Ba:values.BL,L=amp?values.La/100:1,angle=amp?values.angA:values.angL,a=angle*Math.PI/180;
 const signed=amp?q*B*L*Math.sin(a):q*1e-6*v*B*Math.sin(a),F=Math.abs(signed),Fscale=amp?2:.0002,norm=Math.max(0,Math.min(1,F/Fscale));
 t(amp?"ЛАБОРАТОРНЫЙ СТЕНД · СИЛА АМПЕРА":"ЛАБОРАТОРНЫЙ СТЕНД · СИЛА ЛОРЕНЦА",62,62,18,"#f4f2e8",true);
 // A horseshoe electromagnet with clearly separated N and S pole shoes.
 rr(185,155,105,260,16,"#52635b","#35443c",2);rr(185,155,105,68,10,"#c64f43","#87372f",1.5);rr(185,347,105,68,10,"#527c9b","#34556e",1.5);
 t("N",225,197,22,"#fff",true);t("S",225,390,22,"#fff",true);
 // Uniform magnetic field across the air gap.
 for(let k=0;k<6;k++){const yy=235+k*22;ctx.strokeStyle="#4b8aa0";ctx.lineWidth=2*S;ctx.beginPath();ctx.moveTo(X(295),Y(yy));ctx.lineTo(X(720),Y(yy));ctx.stroke();ctx.beginPath();ctx.moveTo(X(710),Y(yy-5));ctx.lineTo(X(720),Y(yy));ctx.lineTo(X(710),Y(yy+5));ctx.stroke();}
 t("B",680,218,14,"#3d829b",true);
 const ox=500,oy=320,ray=120*(amp?.45+.55*q/10:.45+.55*v/10),ux=Math.cos(a),uy=-Math.sin(a);
 if(amp){
  // Current-carrying conductor as a copper rod crossing the magnetic gap.
  const cg=ctx.createLinearGradient(X(ox),Y(oy-10),X(ox),Y(oy+10));cg.addColorStop(0,"#f4bd87");cg.addColorStop(.5,"#b86a42");cg.addColorStop(1,"#703e2d");ctx.save();ctx.lineCap="round";ctx.strokeStyle=cg;ctx.lineWidth=18*S;ctx.beginPath();ctx.moveTo(X(ox-ray*.5*ux),Y(oy-ray*.5*uy));ctx.lineTo(X(ox+ray*.5*ux),Y(oy+ray*.5*uy));ctx.stroke();ctx.restore();
  const ex=ox+ray*.5*ux,ey=oy+ray*.5*uy; t("I",ex+8,ey-12,14,"#b94e36",true);
  // Current direction arrow along the conductor.
  ctx.strokeStyle="#fff0d6";ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(ox-ray*.15*ux),Y(oy-ray*.15*uy));ctx.lineTo(X(ox+ray*.18*ux),Y(oy+ray*.18*uy));ctx.stroke();
 }else{
  // A charged particle and its curved track through the magnetic field.
  const positive=q>=0,particleColor=positive?"#c94e45":"#4f78b8";
  ctx.strokeStyle=particleColor;ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(ox-150),Y(oy+60));ctx.bezierCurveTo(X(ox-80),Y(oy+60),X(ox-30),Y(oy+25),X(ox),Y(oy));ctx.bezierCurveTo(X(ox+55),Y(oy-45* Math.sign(signed||1)),X(ox+105),Y(oy-50*Math.sign(signed||1)),X(ox+155),Y(oy-48*Math.sign(signed||1)));ctx.stroke();
  ctx.beginPath();ctx.arc(X(ox),Y(oy),15*S,0,Math.PI*2);ctx.fillStyle=particleColor;ctx.fill();t(positive?"+":"−",ox-6,oy+6,17,"#fff",true);
  t("v",ox-125,oy+42,14,"#3c7c92",true);
 }
 // Angle and force vectors, with magnitude tied to all physical controls.
 ctx.strokeStyle="#8b9b8e";ctx.lineWidth=1.5*S;ctx.beginPath();ctx.arc(X(ox),Y(oy),34*S,-a,0);ctx.stroke();t("α = "+angle+"°",ox+39,oy-28,13,themeColor('--ui-accent-strong','#a94370'),true);
 const forceX=ox+235,forceY=oy-12,fr=13+42*norm;
 ctx.beginPath();ctx.arc(X(forceX),Y(forceY),fr*S,0,Math.PI*2);ctx.strokeStyle="#d49a35";ctx.lineWidth=3*S;ctx.stroke();
 if(signed>0){ctx.beginPath();ctx.arc(X(forceX),Y(forceY),fr*.45*S,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(X(forceX),Y(forceY),3*S,0,Math.PI*2);ctx.fillStyle="#d49a35";ctx.fill();}
 else if(signed<0){ctx.beginPath();ctx.moveTo(X(forceX-fr*.5),Y(forceY-fr*.5));ctx.lineTo(X(forceX+fr*.5),Y(forceY+fr*.5));ctx.moveTo(X(forceX-fr*.5),Y(forceY+fr*.5));ctx.lineTo(X(forceX+fr*.5),Y(forceY-fr*.5));ctx.stroke();}
 t(signed>0?"F ⊙":signed<0?"F ⊗":"F = 0",forceX-fr,forceY+fr+20,14,"#a76c22",true);
 t(amp?"I = "+q.toFixed(1)+" А · L = "+values.La+" см":"q = "+q+" мкКл · v = "+v.toFixed(1)+" м/с",75,455,13,themeColor('--scene-ink','#54283b'),true);
 t("B = "+B.toFixed(1)+" Тл · α = "+angle+"°",75,480,13,themeColor('--scene-muted','#885d70'));
 t("F = "+F.toExponential(3)+" Н",650,455,15,"#a76c22",true);
 rr(55,500,890,25,6,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t(amp?"F = BIL sin α":"F = |q|vB sin α",78,518,13,themeColor('--scene-ink','#54283b'),true);
}
function drawInductionBench(w,h){
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const wire=(pts,color="#303b38",width=6)=>{ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1]));for(let k=1;k<pts.length;k++)ctx.lineTo(X(pts[k][0]),Y(pts[k][1]));ctx.strokeStyle=color;ctx.lineWidth=width*S;ctx.stroke();ctx.restore();};
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(510));ctx.stroke();}for(let y=90;y<510;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 if(active==="indFlux"){
  const B=values.Bind,A=values.Aind,angle=values.phiAng,theta=angle*Math.PI/180,phi=B*A*1e-4*Math.cos(theta),cx=490,cy=280,rad=120;
  t("ЛАБОРАТОРНЫЙ СТЕНД · МАГНИТНЫЙ ПОТОК",62,62,18,"#f4f2e8",true);
  // A tilted conducting loop with a visible surface normal.
  ctx.save();ctx.translate(X(cx),Y(cy));ctx.rotate(-theta*.65);ctx.strokeStyle="#b86a42";ctx.lineWidth=8*S;ctx.beginPath();ctx.ellipse(0,0,X(rad),Y(75),0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="#f0bd88";ctx.lineWidth=2*S;ctx.beginPath();ctx.ellipse(0,-3*S,X(rad-5),Y(70),0,0,Math.PI*2);ctx.stroke();ctx.restore();
  // Field vectors pierce the loop plane; their strength follows B.
  const count=Math.max(2,Math.min(9,Math.round(B*4)));ctx.save();ctx.globalAlpha=.3+Math.min(.65,B/2);
  for(let k=0;k<count;k++){const x=cx-85+k*170/Math.max(1,count-1);wire([[x,cy-140],[x,cy+140]],"#4b8aa0",2);ctx.beginPath();ctx.moveTo(X(x-6),Y(cy+126));ctx.lineTo(X(x),Y(cy+140));ctx.lineTo(X(x+6),Y(cy+126));ctx.strokeStyle="#4b8aa0";ctx.lineWidth=2*S;ctx.stroke();}
  ctx.restore();
  const nx=cx+Math.cos(theta)*rad*.8,ny=cy-Math.sin(theta)*rad*.8;ctx.strokeStyle="#d49a35";ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(cx),Y(cy));ctx.lineTo(X(nx),Y(ny));ctx.stroke();t("n",nx+8,ny,14,"#a76c22",true);
  t("B = "+B.toFixed(2)+" Тл",75,155,14,themeColor('--scene-ink','#54283b'),true);t("S = "+A+" см²",75,182,14,themeColor('--scene-muted','#885d70'));t("θ = "+angle+"°",75,209,14,themeColor('--scene-muted','#885d70'));
  t("Φ = "+phi.toFixed(5)+" Вб",700,205,16,"#9b6330",true);
  t("Поток максимален при θ = 0° и равен нулю при θ = 90°",250,455,13,themeColor('--scene-ink','#54283b'),true);
  rr(55,488,890,30,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("Φ = B · S · cos θ",78,509,14,themeColor('--scene-ink','#54283b'),true);
 }else if(active==="indFaraday"||active==="indLenz"){
  const N=values.Nind,zStart=values.zind/100,vSet=values.vind,a=values.aind/100,R=values.Rind,B0=.2,z=Math.max(-.2,Math.min(.2,zStart+vSet*elapsed)),v=(paused||(z===.2&&vSet>0)||(z===-.2&&vSet<0))?0:vSet;
  const phi0=B0*Math.PI*a*a,den=1+z*z/(a*a),phi=phi0/Math.pow(den,1.5),dPhidz=-3*z*phi0/(a*a*Math.pow(den,2.5)),emf=-N*dPhidz*v,current=emf/R;
  const cx=530,cy=290,coilRx=34,coilRy=95,turns=Math.max(6,Math.min(32,Math.round(N/6))),magX=cx+(z/.2)*190;
  t(active==="indLenz"?"ЛАБОРАТОРНЫЙ СТЕНД · ПРАВИЛО ЛЕНЦА":"ЛАБОРАТОРНЫЙ СТЕНД · ЗАКОН ФАРАДЕЯ",62,62,18,"#f4f2e8",true);
  // Coil wound around a dark laminated core.
  rr(cx-20,cy-coilRy*.72,40,coilRy*1.44,10,"#65716b","#3e4b45",1.5);
  for(let k=0;k<turns;k++){const yy=cy-coilRy+2*coilRy*k/Math.max(1,turns-1);ctx.beginPath();ctx.ellipse(X(cx),Y(yy),X(coilRx),Y(9),0,0,Math.PI*2);ctx.strokeStyle="#b86a42";ctx.lineWidth=4*S;ctx.stroke();ctx.beginPath();ctx.ellipse(X(cx-1),Y(yy-1),X(coilRx-2),Y(7),0,0,Math.PI*2);ctx.strokeStyle="#f0bd88";ctx.lineWidth=1.5*S;ctx.stroke();}
  // Magnet position and polarity follow the signed displacement.
  rr(magX-58,cy-24,58,48,7,"#4f78b8","#345b8b",1.5);rr(magX,cy-24,58,48,7,"#c64f43","#87372f",1.5);
  t("S",magX-37,cy+7,20,"#fff",true);t("N",magX+20,cy+7,20,"#fff",true);
  if(v!==0){wire([[magX+58,cy+42],[magX+58+(v>0?60:-60),cy+42]],"#c64f43",3);t(v>0?"движение →":"движение ←",magX+60,cy+65,12,"#9c4a40",true);}
  // Galvanometer responds to induced current and reverses with its sign.
  rr(760,205,130,135,13,"#303a35","#1f2924",2);rr(770,215,110,92,8,themeColor('--scene-panel','#fffafd'),"#9da59b",1);
  ctx.beginPath();ctx.arc(X(825),Y(263),X(39),Math.PI,Math.PI*2);ctx.strokeStyle="#65716a";ctx.lineWidth=2*S;ctx.stroke();
  for(let k=0;k<=8;k++){const ang=Math.PI+Math.PI*k/8;ctx.beginPath();ctx.moveTo(X(825+32*Math.cos(ang)),Y(263+32*Math.sin(ang)));ctx.lineTo(X(825+37*Math.cos(ang)),Y(263+37*Math.sin(ang)));ctx.stroke();}
  const meterNorm=Math.min(1,Math.abs(current)/.08),needle=Math.PI*1.5+(current>=0?1:-1)*meterNorm*.85;ctx.beginPath();ctx.moveTo(X(825),Y(263));ctx.lineTo(X(825+29*Math.cos(needle)),Y(263+29*Math.sin(needle)));ctx.strokeStyle="#bd5748";ctx.lineWidth=3*S;ctx.stroke();
  t("ГАЛЬВАНОМЕТР",774,329,10,"#f4f2e8",true);
  const norm=meterNorm;if(Math.abs(current)>1e-10){for(let k=-1;k<=1;k++){const dir=current>0?1:-1;wire([[cx-coilRx-18,cy+k*22],[cx-coilRx-18+dir*(18+42*norm),cy+k*22]],"#d49a35",3);}}
  t("x = "+(z*100).toFixed(1)+" см · v = "+v.toFixed(2)+" м/с",75,155,13,themeColor('--scene-ink','#54283b'),true);
  t("N = "+N+" · R = "+R+" Ом",75,182,13,themeColor('--scene-muted','#885d70'));
  t("Φ = "+phi.toExponential(3)+" Вб",75,209,13,themeColor('--scene-muted','#885d70'));
  t("ε = "+emf.toExponential(3)+" В",75,236,14,"#9b6330",true);
  t("Iинд = "+current.toExponential(3)+" А",75,263,14,"#9b6330",true);
  t(v===0?"Магнит неподвижен — индукционного тока нет":active==="indLenz"?"Индукционный ток противодействует изменению потока":"Быстрее движение — больше ЭДС индукции",250,455,13,themeColor('--scene-ink','#54283b'),true);
  rr(55,488,890,30,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("ε = −N · ΔΦ/Δt",78,509,14,themeColor('--scene-ink','#54283b'),true);
 }else{
  const U1=values.Utr,N1=values.N1tr,N2=values.N2tr,U2=U1*N2/N1,phase=Math.sin(elapsed*2.5),flux=Math.abs(phase),turns1=Math.max(4,Math.min(18,Math.round(N1/25))),turns2=Math.max(4,Math.min(18,Math.round(N2/25)));
  t("ЛАБОРАТОРНЫЙ СТЕНД · ТРАНСФОРМАТОР",62,62,18,"#f4f2e8",true);
  // Laminated iron core and separate primary/secondary windings.
  ctx.save();ctx.shadowColor="rgba(30,35,30,.2)";ctx.shadowBlur=10*S;rr(335,165,330,245,20,"#5a6760","#36443d",2);ctx.restore();
  rr(375,205,250,165,14,"#e6e5d9","#89958b",1.5);
  const drawWinding=(x,turns,label,col)=>{for(let k=0;k<turns;k++){const yy=220+k*135/Math.max(1,turns-1);ctx.beginPath();ctx.ellipse(X(x),Y(yy),X(38),Y(10),0,0,Math.PI*2);ctx.strokeStyle="#79452f";ctx.lineWidth=6*S;ctx.stroke();ctx.beginPath();ctx.ellipse(X(x-1),Y(yy-1),X(36),Y(8),0,0,Math.PI*2);ctx.strokeStyle=col;ctx.lineWidth=3*S;ctx.stroke();}};
  drawWinding(355,turns1,"N₁","#d88a55");drawWinding(645,turns2,"N₂","#6c9eae");
  // Animated magnetic flux in the core.
  for(let k=0;k<4;k++){const yy=235+k*35;wire([[405,yy],[595,yy]],"#4b8aa0",2);}
  rr(90,215,145,120,12,"#303a35","#1f2924",2);rr(101,228,123,45,7,themeColor('--scene-panel','#fffafd'),"#8d9a8b",1);
  t("ВХОД",137,246,11,themeColor('--scene-ink','#54283b'),true);t("U₁ = "+U1+" В",115,292,15,"#f4f2e8",true);t("N₁ = "+N1,115,316,12,"#d4dfd1");
  rr(770,215,145,120,12,"#303a35","#1f2924",2);rr(781,228,123,45,7,themeColor('--scene-panel','#fffafd'),"#8d9a8b",1);
  t("ВЫХОД",817,246,11,themeColor('--scene-ink','#54283b'),true);t("U₂ = "+U2.toFixed(2)+" В",788,292,15,"#f4f2e8",true);t("N₂ = "+N2,805,316,12,"#d4dfd1");
  const lamp=ctx.createRadialGradient(X(842),Y(380),2,X(842),Y(380),X(45));lamp.addColorStop(0,"rgba(255,235,150,"+(.2+.75*flux)+")");lamp.addColorStop(1,"rgba(240,170,60,0)");ctx.fillStyle=lamp;ctx.beginPath();ctx.arc(X(842),Y(380),X(45),0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(X(842),Y(380),X(16),0,Math.PI*2);ctx.fillStyle="#e9c56d";ctx.fill();ctx.strokeStyle="#a17c3e";ctx.stroke();
  t("Переменный поток",410,440,13,themeColor('--scene-ink','#54283b'),true);
  rr(55,488,890,30,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("U₂/U₁ = N₂/N₁     ·     U₂ = "+U2.toFixed(2)+" В",78,509,14,themeColor('--scene-ink','#54283b'),true);
 }
}
function drawElectricConcept(w,h){
 if(active==='indFlux'||active==='indFaraday'||active==='indLenz'||active==='indTransformer'){drawInductionBench(w,h);return;}
 if(active==='magAmpere'||active==='magLorentz'){drawMagneticForceBench(w,h);return;}
 if(active==='magWire'||active==='magCoil'||active==='magCurrents'){drawMagneticBench(w,h);return;}
 if(active==='electroVoltage'||active==='capacitor'){drawPlateBench(w,h);return;}
 if(active==='electroCharges'||active==='electroField'){drawElectroBench(w,h);return;}
 grid(w,h);const cx=w*.5,cy=h*.52,len=Math.min(w,h)*.34;
 const plate=(x,y,wide,high,col)=>{ctx.fillStyle=col;ctx.fillRect(x-wide/2,y-high/2,wide,high);};
 if(active==='electroCharges'){const q1=values.q1,q2=values.q2,r=values.rq,sep=Math.min(len*1.35,24+r*5),x1=cx-sep/2,x2=cx+sep/2;const positive=(x,y,q)=>{ctx.strokeStyle=q>0?'#e34f4f':q<0?themeColor('--ui-accent-strong','#a94370'):'#92978e';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,22,0,Math.PI*2);ctx.stroke();text(q>0?'+':q<0?'−':'0',x-7,y+7,20,q>0?'#e34f4f':q<0?themeColor('--ui-accent-strong','#a94370'):'#92978e',true);};positive(x1,cy,q1);positive(x2,cy,q2);ctx.strokeStyle='#92978e';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x1,cy+34);ctx.lineTo(x2,cy+34);ctx.stroke();ctx.setLineDash([]);text('q₁ = '+q1+' мкКл',x1-40,cy-45,12);text('q₂ = '+q2+' мкКл',x2-40,cy-45,12);text('r = '+r+' см',cx-24,cy+60,13,themeColor('--ui-accent-strong','#a94370'),true);const repel=q1*q2>0;if(q1*q2!==0){drawArrow(x1,cy,35,0,themeColor('--ui-accent-strong','#a94370'),repel?-1:1,0);drawArrow(x2,cy,35,0,themeColor('--ui-accent-strong','#a94370'),repel?1:-1,0);text(repel?'Отталкивание':'Притяжение',cx-65,h*.88,14,'#b77a28',true);}else text('F = 0 — взаимодействия нет',cx-95,h*.88,13,'#92978e',true);return;}
 if(active==='electroField'){const q=values.qE,r=values.rE,sgn=q>=0?1:-1;const px=cx,py=cy,rad=35+r*5;ctx.strokeStyle=themeColor('--ui-accent','#d96f9b');ctx.lineWidth=2;if(q!==0){for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(px+Math.cos(a)*rad,py+Math.sin(a)*rad);ctx.lineTo(px+Math.cos(a)*len,py+Math.sin(a)*len);ctx.stroke();drawArrow(px+Math.cos(a)*len*.78,py+Math.sin(a)*len*.78,15,0,themeColor('--ui-accent','#d96f9b'),sgn*Math.cos(a),sgn*Math.sin(a));}}ctx.fillStyle=q>0?'#df4b4b':q<0?themeColor('--ui-accent-strong','#a94370'):'#92978e';ctx.beginPath();ctx.arc(px,py,24,0,Math.PI*2);ctx.fill();text(q>0?'+':q<0?'−':'0',px-7,py+7,20,'#fff',true);text('Q = '+q+' мкКл',w*.07,30,14,themeColor('--ui-accent-strong','#a94370'),true);text('r = '+r+' см',w*.07,55,13);text(q===0?'Q = 0 — поле отсутствует':q>0?'Поле направлено от положительного заряда':'Поле направлено к отрицательному заряду',w*.07,h*.91,12);return;}
 if(active==='electroVoltage'){const U=values.Vpl,d=values.dpl,spacing=Math.max(32,Math.min(100,d*4)),plx=cx-spacing/2,prx=cx+spacing/2,strength=U/d;plate(plx,cy,12,len*.7,'#df4b4b');plate(prx,cy,12,len*.7,themeColor('--ui-accent-strong','#a94370'));const count=Math.max(2,Math.min(10,Math.round(U/10)));ctx.save();ctx.globalAlpha=.3+Math.min(.65,strength/100);ctx.lineWidth=1.5+Math.min(3,strength/20);for(let i=0;i<count;i++){const yy=cy-(count-1)*len*.045/2+i*len*.045;drawArrow(plx+12,yy,Math.max(15,spacing-25),0,'#e0a12c',1,0);}ctx.restore();const phase=(elapsed*1.4)%1;for(let i=0;i<count;i++){const yy=cy-(count-1)*len*.06/2+i*len*.06;ctx.fillStyle='#f0ba42';ctx.beginPath();ctx.arc(plx+18+phase*Math.max(10,spacing-36),yy,3.5,0,Math.PI*2);ctx.fill();}text('U = '+U+' В',w*.07,30,14,themeColor('--ui-accent-strong','#a94370'),true);text('E',cx,cy-10,13,'#e0a12c',true);text('d = '+d+' см · E = '+strength.toFixed(1)+' В/см',w*.07,55,13);text('Напряжение усиливает поле между пластинами',w*.07,h*.91,12);return;} if(active==='capacitor'){const C=values.Ccap,U=values.Ucap,q=C*U,W=.5*C*1e-6*U*U,spacing=Math.max(38,110-C*.65),plx=cx-spacing/2,prx=cx+spacing/2,energyFactor=Math.min(1,W/.06);plate(plx,cy,12,len*.65,'#df4b4b');plate(prx,cy,12,len*.65,themeColor('--ui-accent-strong','#a94370'));const dots=Math.max(4,Math.min(24,Math.round(C/4)));for(let i=0;i<dots;i++){const yy=cy-len*.24+(i%4)*len*.16,side=i%2===0?plx+12:prx-12,px=side+(i%2===0?1:-1)*(elapsed*15%Math.max(12,spacing-24));ctx.fillStyle=i%2===0?'#f3a63a':'#4f78b8';ctx.beginPath();ctx.arc(px,yy,3.5,0,Math.PI*2);ctx.fill();}ctx.save();ctx.globalAlpha=.15+energyFactor*.65;ctx.lineWidth=2+energyFactor*3;ctx.strokeStyle='#e2a12e';for(let i=0;i<Math.max(2,Math.min(12,Math.round(U/8)));i++){const yy=cy-len*.3+i*len*.055;ctx.beginPath();ctx.moveTo(plx+12,yy);ctx.lineTo(prx-12,yy);ctx.stroke();}ctx.restore();text('C = '+C+' мкФ · U = '+U+' В',w*.07,30,14,themeColor('--ui-accent-strong','#a94370'),true);text('E',cx,cy-10,13,'#e0a12c',true);text('Q = '+q.toFixed(1)+' мкКл',w*.07,55,13);text('W = '+W.toFixed(3)+' Дж',w*.07,80,13,'#b77a28',true);text('Ёмкость меняет зазор · напряжение — насыщенность поля',w*.07,h*.91,12);return;} if(active==='magWire'){const I=values.Iw,r=values.rw,rad=35+r*8,count=Math.max(2,Math.min(10,Math.round(I))),phase=(elapsed*I*.45)%1;ctx.fillStyle='#df4b4b';ctx.beginPath();ctx.arc(cx,cy,22,0,Math.PI*2);ctx.fill();text('I ⊙',cx-14,cy+6,16,'#fff',true);ctx.strokeStyle=themeColor('--ui-accent','#d96f9b');ctx.lineWidth=1.5+I*.2;for(let k=1;k<=count;k++){ctx.beginPath();ctx.arc(cx,cy,rad+k*14,0,Math.PI*2);ctx.stroke();}for(let k=0;k<count;k++){const rr=rad+k*14,a=phase*Math.PI*2+k*.35;ctx.fillStyle=themeColor('--ui-accent','#d96f9b');ctx.beginPath();ctx.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,3+I*.18,0,Math.PI*2);ctx.fill();}drawArrow(cx+rad,cy,20,0,themeColor('--ui-accent','#d96f9b'),0,-1);text('B',cx+rad+8,cy-20,13,themeColor('--ui-accent','#d96f9b'),true);text('I = '+I+' А · r = '+r+' см',w*.07,30,14,themeColor('--ui-accent-strong','#a94370'),true);text('B = '+(2e-7*I/(r/100)).toExponential(2)+' Тл',w*.07,55,13);text('Радиус поля зависит от расстояния · плотность от тока',w*.07,h*.91,12);return;} if(active==='magCoil'){
  const N=values.Ncoil,I=values.Icoil,Lcm=values.Lcoil,L=Lcm/100,n=N/L,B=4*Math.PI*1e-7*n*I;
  const x1=cx-len*.68*(Lcm/50),x2=cx+len*.68*(Lcm/50),rx=10,ry=len*.24;
  const turns=Math.max(5,Math.min(34,Math.round(N/6))),sign=I>=0?1:-1;
  ctx.strokeStyle='#d64c4c';ctx.lineWidth=2.2;
  for(let i=0;i<turns;i++){
    const x=x1+(x2-x1)*i/Math.max(1,turns-1);
    ctx.beginPath();ctx.ellipse(x,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
    if(I!==0)drawArrow(x+rx,cy,12,0,'#df4b4b',0,-sign);
  }
  const bNorm=Math.min(1,Math.abs(B)/.003),fieldCount=I===0?0:Math.max(1,Math.round(2+7*bNorm));
  for(let j=0;j<fieldCount;j++){
    const yy=cy+(j-(fieldCount-1)/2)*Math.min(13,ry*.22);
    drawArrow(x1+8,yy,Math.max(14,(x2-x1-16)*(.35+.6*bNorm)),0,themeColor('--ui-accent','#d96f9b'),sign,0);
  }
  text(I===0?'—':I>0?'S':'N',x1-22,cy+5,16,themeColor('--ui-accent-strong','#a94370'),true);text(I===0?'—':I>0?'N':'S',x2+8,cy+5,16,'#df4b4b',true);
  text('Красные стрелки — направление тока в витках',w*.07,27,12,'#c44b4b',true);
  text('N = '+N+' витков · I = '+I.toFixed(1)+' А',w*.07,50,12,themeColor('--ui-accent-strong','#a94370'),true);
  text('l = '+Lcm+' см · n = '+n.toFixed(0)+' витков/м',w*.07,73,12);
  text('B = '+Math.abs(B).toExponential(3)+' Тл · '+(I===0?'тока нет':I>0?'поле направлено →':'поле направлено ←'),w*.07,96,12,themeColor('--ui-accent','#d96f9b'),true);
  text('Правило правой руки: пальцы по току в витках, большой палец к N',w*.07,h*.91,11);
  return;
 }if(active==='magAmpere'||active==='magLorentz'){
  const amp=active==='magAmpere';
  const q=amp?values.Ia:values.qL, speed=amp?values.Ia:values.vL;
  const B=amp?values.Ba:values.BL, L=amp?values.La/100:1;
  const angle=amp?values.angA:values.angL, a=angle*Math.PI/180;
  const signedForce=amp?q*B*L*Math.sin(a):q*1e-6*speed*B*Math.sin(a);
  const force=Math.abs(signedForce), maxForce=amp?2:.0002;
  const strength=Math.max(0,Math.min(1,force/maxForce));
  const originX=cx,originY=cy+len*.08,baseRay=len*.55;
  const fieldRay=baseRay*(B/2);
  if(B>0)for(let j=-2;j<=2;j++)drawArrow(cx-fieldRay*.55,originY+j*19,fieldRay,0,themeColor('--ui-accent','#d96f9b'),1,0);
  text('B = '+B.toFixed(1)+' Тл',cx+fieldRay*.55+8,originY-10,12,themeColor('--ui-accent','#d96f9b'),true);
  const vectorMagnitude=amp?q/10:speed/10;
  const ray=baseRay*(.25+.75*vectorMagnitude);
  const ux=Math.cos(a),uy=-Math.sin(a);
  drawArrow(originX,originY,ray,0,'#df4b4b',ux,uy);
  text(amp?'I':'v',originX+ray*ux+8,originY+ray*uy-8,13,'#d94d4d',true);
  ctx.strokeStyle=themeColor('--ui-accent-strong','#a94370');ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(originX,originY,25,-a,0);ctx.stroke();
  text('α = '+angle+'°',originX+29,originY-19,12,themeColor('--ui-accent-strong','#a94370'),true);
  const fr=8+30*strength,fx=originX,fy=originY-len*.36;
  ctx.strokeStyle='#d99a2b';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(fx,fy,fr,0,Math.PI*2);ctx.stroke();
  const into=signedForce>0;
  if(force>1e-12){
   ctx.beginPath();ctx.arc(fx,fy,fr*.38,0,Math.PI*2);ctx.stroke();
   if(into){ctx.beginPath();ctx.moveTo(fx-fr*.68,fy-fr*.68);ctx.lineTo(fx+fr*.68,fy+fr*.68);ctx.moveTo(fx-fr*.68,fy+fr*.68);ctx.lineTo(fx+fr*.68,fy-fr*.68);ctx.stroke();}
   else{ctx.beginPath();ctx.arc(fx,fy,Math.max(2,fr*.12),0,Math.PI*2);ctx.fillStyle='#d99a2b';ctx.fill();}
   text(into?'F ⊗ — в плоскость рисунка':'F ⊙ — из плоскости рисунка',fx+fr+7,fy+4,11,'#b77d1e',true);
  }else text('F = 0',fx+fr+7,fy+4,12,'#b77d1e',true);
  text('α — угол между '+(amp?'I':'v')+' и B',w*.07,25,12,themeColor('--ui-accent-strong','#a94370'),true);
  text(amp?'I='+q.toFixed(1)+' А · L='+values.La+' см · B='+B.toFixed(1)+' Тл':'q='+q+' мкКл · v='+speed.toFixed(1)+' м/с · B='+B.toFixed(1)+' Тл',w*.07,49,12);
  text('F = '+force.toExponential(3)+' Н',w*.07,73,14,'#b77d1e',true);
  text('Размер символа силы показывает её модуль; ⊗ — в экран, ⊙ — из экрана',w*.07,h*.91,10);
  return;
 }if(active==='magCurrents'){const same=values.dirC===0,I1=values.Ic1,I2=values.Ic2,d=values.dc,sep=70+d*8,force=Math.min(60,I1*I2/d*2),x1=cx-sep/2,x2=cx+sep/2;for(const x of [x1,x2]){ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,cy-len*.55);ctx.lineTo(x,cy+len*.55);ctx.stroke();}drawArrow(x1,cy,45,0,'#df4b4b',0,-1);drawArrow(x2,cy,45,0,'#df4b4b',0,same?-1:1);text('I₁ ↑',x1-18,cy-len*.58-8,12,'#d94d4d',true);text(same?'I₂ ↑':'I₂ ↓',x2-18,cy-len*.58-8,12,'#d94d4d',true);drawArrow(x1,cy,40,0,'#e0a12c',same?1:-1,0);drawArrow(x2,cy,40,0,'#e0a12c',same?-1:1,0);drawArrow(x1,cy-len*.35,force,0,themeColor('--ui-accent','#d96f9b'),same?1:-1,0);drawArrow(x2,cy-len*.35,force,0,themeColor('--ui-accent','#d96f9b'),same?-1:1,0);text('F₁₂',x1+(same?force+4:-force-28),cy-len*.35-5,11,themeColor('--ui-accent','#d96f9b'),true);text('F₂₁',x2+(same?-force-28:force+4),cy-len*.35-5,11,themeColor('--ui-accent','#d96f9b'),true);text('I₁='+I1+' А · I₂='+I2+' А · d='+d+' см',w*.07,30,13,themeColor('--ui-accent-strong','#a94370'),true);text(same?'Токи одного направления':'Токи противоположных направлений',w*.07,55,13);text(same?'Притяжение':'Отталкивание',w*.07,80,13,'#b77a28',true);text('Смещение проводников и сила меняются',w*.07,h*.91,12);return;} if(active==='indFlux'){const B=values.Bind,A=values.Aind,theta=values.phiAng*Math.PI/180,phi=B*A*1e-4*Math.cos(theta),rad=Math.max(30,Math.min(95,25+A*3)),pulse=(elapsed*1.4)%1;ctx.save();ctx.translate(cx,cy);ctx.rotate(theta+Math.PI/2);ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=3;ctx.strokeRect(-rad,-rad*.55,rad*2,rad*1.1);ctx.restore();drawArrow(cx,cy,Math.min(75,rad*.8),0,'#df4b4b',Math.cos(theta),Math.sin(theta));text('n',cx+Math.cos(theta)*rad*.8+7,cy+Math.sin(theta)*rad*.8,12,'#df4b4b',true);const n=Math.max(2,Math.min(10,Math.round(B*5)));ctx.save();ctx.globalAlpha=.2+.75*Math.abs(Math.cos(theta));for(let i=-n;i<=n;i++){drawArrow(cx-len*.48,cy+i*len*.055,len*.96,0,themeColor('--ui-accent','#d96f9b'),1,0);}ctx.restore();for(let i=0;i<4;i++){const x=cx-len*.4+pulse*len*.8;ctx.fillStyle=themeColor('--ui-accent','#d96f9b');ctx.beginPath();ctx.arc(x,cy+(i-1.5)*len*.1,4,0,Math.PI*2);ctx.fill();}text('B',cx+len*.42,cy-10,12,themeColor('--ui-accent','#d96f9b'),true);text('Φ = '+phi.toFixed(5)+' Вб',w*.07,30,14,themeColor('--ui-accent-strong','#a94370'),true);text('B='+B+' Тл · S='+A+' см² · θ='+values.phiAng+'°',w*.07,55,12);text('Площадь, угол и плотность магнитного поля видны',w*.07,h*.91,12);return;} if(active==='indFaraday'||active==='indLenz'){
  const N=values.Nind,zStart=values.zind/100,vSet=values.vind,a=values.aind/100,R=values.Rind,B0=.2,z=Math.max(-.2,Math.min(.2,zStart+vSet*elapsed)),v=(paused||(z===.2&&vSet>0)||(z===-.2&&vSet<0))?0:vSet;
  const phi0=B0*Math.PI*a*a,den=1+z*z/(a*a),phi=phi0/Math.pow(den,1.5);
  const dPhidz=-3*z*phi0/(a*a*Math.pow(den,2.5)),emf=-N*dPhidz*v,current=emf/R;
  const xCoil=cx+len*.15,xMag=xCoil+(z/.2)*len*.42,magnetW=54,magnetH=27;
  const coilRx=16,coilRy=len*(.18+.25*((a-.03)/.05)),turns=Math.max(5,Math.min(22,Math.round(N/9)));
  ctx.strokeStyle='#b77a28';ctx.lineWidth=2.2;
  for(let i=0;i<turns;i++){const y=cy-coilRy+2*coilRy*i/Math.max(1,turns-1);ctx.beginPath();ctx.ellipse(xCoil,y,coilRx,7,0,0,Math.PI*2);ctx.stroke();}
  ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.fillRect(xMag-magnetW/2,cy-magnetH/2,magnetW/2,magnetH);
  ctx.fillStyle='#d94d4d';ctx.fillRect(xMag,cy-magnetH/2,magnetW/2,magnetH);
  text('S',xMag-magnetW*.34,cy+5,14,'#fff',true);text('N',xMag+magnetW*.16,cy+5,14,'#fff',true);
  for(let k=-2;k<=2;k++)drawArrow(xCoil-55,cy+k*13,105,0,themeColor('--ui-accent-strong','#a94370'),1,0);
  text('Bмагн',xCoil-42,cy-coilRy-10,11,themeColor('--ui-accent-strong','#a94370'),true);
  const inducedCurrentNorm=Math.min(1,Math.abs(current)/50);
  if(Math.abs(current)>1e-10){
    const dir=current>0?1:-1,inducedLen=12+44*inducedCurrentNorm;
    for(let k=-1;k<=1;k++)drawArrow(xCoil-28,cy+k*18,inducedLen,0,themeColor('--ui-accent','#d96f9b'),dir,0);
    text('Bинд',xCoil+32,cy-coilRy-10,11,themeColor('--ui-accent','#d96f9b'),true);
    for(let k=-1;k<=1;k++)drawArrow(xCoil-coilRx,cy+k*18,12,0,themeColor('--ui-accent','#d96f9b'),0,-dir);
    text(current>0?'Iинд ↻':'Iинд ↺',xCoil+coilRx+12,cy+coilRy*.65,13,themeColor('--ui-accent','#d96f9b'),true);
  }else text('Iинд = 0',xCoil+coilRx+12,cy+coilRy*.65,13,themeColor('--ui-accent','#d96f9b'),true);
  const motion=v===0?'магнит неподвижен':v>0?'движение →':'движение ←';
  if(v!==0)drawArrow(xMag+magnetW*.45,cy+magnetH*.9,Math.min(48,Math.abs(v)*20),0,'#d94d4d',v>0?1:-1,0);
  if(active==='indLenz'&&Math.abs(current)>1e-10)drawArrow(xMag-magnetW*.5,cy+magnetH*1.55,12+28*inducedCurrentNorm,0,'#b77a28',v>0?-1:1,0);
  text('x = '+(z*100).toFixed(1)+' см · '+motion,w*.07,25,12,themeColor('--ui-accent-strong','#a94370'),true);
  text('Φ₁ = '+phi.toExponential(3)+' Вб · N = '+N,w*.07,49,12);
  text('ε = '+emf.toExponential(3)+' В · I = '+current.toExponential(3)+' А',w*.07,73,12,themeColor('--ui-accent','#d96f9b'),true);
  text(active==='indLenz'?(v===0?'Поток не меняется — индукционного тока нет':'Сила катушки направлена против движения магнита'):(v===0?'Поток есть, но магнит стоит: ЭДС равна нулю':'Быстрее движение → быстрее меняется поток → больше ЭДС'),w*.07,h*.91,11);
  return;
 }if(active==='indTransformer'){const U1=values.Utr,N1=values.N1tr,N2=values.N2tr,U2=U1*N2/N1,loops1=Math.max(3,Math.min(15,Math.round(N1/35))),loops2=Math.max(3,Math.min(15,Math.round(N2/35))),phase=Math.sin(elapsed*2.5+Math.PI/2),flux=Math.abs(phase)*Math.min(1,(U1/N1)/.24);ctx.strokeStyle='#92978e';ctx.lineWidth=8;ctx.strokeRect(cx-42,cy-len*.3,84,len*.6);ctx.strokeStyle='#d8a345';ctx.lineWidth=3+flux*2;for(let i=0;i<loops1;i++){ctx.beginPath();ctx.ellipse(cx-58,cy,16,8+i*2,0,0,Math.PI*2);ctx.stroke();}for(let i=0;i<loops2;i++){ctx.beginPath();ctx.ellipse(cx+58,cy,16,8+i*2,0,0,Math.PI*2);ctx.stroke();}const bLen=Math.min(90,flux*90);if(bLen>2)drawArrow(cx,cy-len*.25,bLen,0,themeColor('--ui-accent','#d96f9b'),0,phase>=0?-1:1);text('B',cx+10,cy-len*.25-8,12,themeColor('--ui-accent','#d96f9b'),true);text('U₁='+U1+' В · U₂='+U2.toFixed(2)+' В',w*.07,30,14,themeColor('--ui-accent-strong','#a94370'),true);text('N₁='+N1+' · N₂='+N2, w*.07,55,13);text('Витки меняются с N · поток пульсирует',w*.07,h*.91,12);return;}
}function drawOhm(w,h){
 const U=values.U,R=values.R,I=U/R;
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy);
 const X=v=>v*sx,Y=v=>v*sy;
 const rounded=(x,y,ww,hh,r,fill,stroke,line=1)=>{
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+ww-r,y);ctx.quadraticCurveTo(x+ww,y,x+ww,y+r);ctx.lineTo(x+ww,y+hh-r);ctx.quadraticCurveTo(x+ww,y+hh,x+ww-r,y+hh);ctx.lineTo(x+r,y+hh);ctx.quadraticCurveTo(x,y+hh,x,y+hh-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}
 };
 const label=(t,x,y,size=13,color='#4c554d',bold=false)=>text(t,X(x),Y(y),Math.max(9,size*S),color,bold);
 const wire=(points)=>{
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='#4b4d4a';ctx.lineWidth=7*S;ctx.beginPath();ctx.moveTo(X(points[0][0]),Y(points[0][1]));for(let i=1;i<points.length;i++)ctx.lineTo(X(points[i][0]),Y(points[i][1]));ctx.stroke();
  ctx.strokeStyle='#bd7550';ctx.lineWidth=2.1*S;ctx.beginPath();ctx.moveTo(X(points[0][0]),Y(points[0][1]));for(let i=1;i<points.length;i++)ctx.lineTo(X(points[i][0]),Y(points[i][1]));ctx.stroke();ctx.restore();
 };
 const terminal=(x,y)=>{
  ctx.save();ctx.shadowColor='rgba(25,28,24,.25)';ctx.shadowBlur=5*S;ctx.fillStyle='#b9c0bd';ctx.beginPath();ctx.arc(X(x),Y(y),7*S,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#66716d';ctx.lineWidth=1.2*S;ctx.stroke();ctx.fillStyle='#eef1ed';ctx.beginPath();ctx.arc(X(x-2),Y(y-2),2.2*S,0,Math.PI*2);ctx.fill();ctx.restore();
 };
 const meter=(x,y,r,kind,value,maxValue,accent)=>{
  ctx.save();ctx.shadowColor='rgba(20,25,22,.22)';ctx.shadowBlur=12*S;ctx.shadowOffsetY=5*S;
  const g=ctx.createRadialGradient(X(x-r*.35),Y(y-r*.42),2*S,X(x),Y(y),r*S);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#dfe4df');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(X(x),Y(y),r*S,0,Math.PI*2);ctx.fill();ctx.shadowColor='transparent';ctx.lineWidth=3*S;ctx.strokeStyle='#69736e';ctx.stroke();
  ctx.fillStyle='#f9faf7';ctx.beginPath();ctx.arc(X(x),Y(y),r*.82*S,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#758079';ctx.lineWidth=1.3*S;
  for(let i=0;i<=10;i++){const a=Math.PI*.78+Math.PI*1.44*i/10,inner=r*.59,outer=r*.7;ctx.beginPath();ctx.moveTo(X(x+Math.cos(a)*inner),Y(y+Math.sin(a)*inner));ctx.lineTo(X(x+Math.cos(a)*outer),Y(y+Math.sin(a)*outer));ctx.stroke();}
  const ratio=Math.max(0,Math.min(1,value/Math.max(maxValue,.001))),a=Math.PI*.78+Math.PI*1.44*ratio;
  ctx.strokeStyle=accent;ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(x),Y(y+5));ctx.lineTo(X(x+Math.cos(a)*r*.58),Y(y+Math.sin(a)*r*.58));ctx.stroke();
  ctx.fillStyle='#59635d';ctx.beginPath();ctx.arc(X(x),Y(y+5),4*S,0,Math.PI*2);ctx.fill();
  ctx.textAlign='center';label(kind,x,y-r*.24,12,'#354139',true);
  label(value.toFixed(2),x,y+r*.39,Math.max(9,12*S),accent,true);
  ctx.textAlign='start';ctx.restore();
 };
 // Workbench and instrument panel
 const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.22;ctx.strokeStyle='#c9c8bd';ctx.lineWidth=1*S;for(let x=24;x<1000;x+=32){ctx.beginPath();ctx.moveTo(X(x),Y(18));ctx.lineTo(X(x),Y(542));ctx.stroke();}for(let y=20;y<560;y+=32){ctx.beginPath();ctx.moveTo(X(18),Y(y));ctx.lineTo(X(982),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor='rgba(35,42,36,.15)';ctx.shadowBlur=18*S;ctx.shadowOffsetY=8*S;rounded(X(38),Y(78),X(924),Y(402),16*S,'#e1e3dc','#b5bcb4',2*S);ctx.restore();
 rounded(X(52),Y(92),X(896),Y(374),12*S,'#f4f5ef','#c6ccc3',1*S);
 label('УЧЕБНЫЙ ЭЛЕКТРИЧЕСКИЙ СТЕНД',75,119,13,'#6a756d',true);
 // Main circuit geometry: source -> switch -> ammeter -> resistor -> source.
 const left=165,right=835,top=205,bottom=405,rx=600,half=52,volY=300,ammX=835,ammY=305;
 // Draw circuit wires behind instruments.
 wire([[left,top],[left,150],[420,150],[420,top]]);
 wire([[420,top],[ammX,top],[ammX,ammY-36]]);
 wire([[ammX,ammY+36],[ammX,bottom],[rx+half,bottom]]);
 wire([[rx-half,bottom],[left,bottom],[left,369]]);wire([[left,242],[left,top]]);wire([[left,242],[left,250]]);wire([[left,355],[left,369]]);
 // Source: compact battery module with terminals.
 ctx.save();ctx.shadowColor='rgba(0,0,0,.2)';ctx.shadowBlur=8*S;ctx.shadowOffsetY=4*S;
 rounded(X(112),Y(250),X(106),Y(105),10*S,'#394d4a','#263632',2*S);ctx.restore();
 rounded(X(122),Y(260),X(86),Y(85),7*S,'#e9eee8','#8e9b91',1.5*S);
 const bat=ctx.createLinearGradient(X(122),0,X(208),0);bat.addColorStop(0,'#a8b5aa');bat.addColorStop(.5,'#f3f5ef');bat.addColorStop(1,'#9aa99e');rounded(X(133),Y(272),X(64),Y(58),6*S,bat,'#7b8980',1*S);
 label('DC',165,293,15,'#354139',true);label(U.toFixed(1)+' V',165,315,12,'#58665c',true);
 label('+',165,242,16,'#bd5b43',true);label('−',165,369,16,'#536c8a',true);
 terminal(left,242);terminal(left,369);
 // Closed switch with metal contacts and lever.
 terminal(420,top);terminal(420,150);
 ctx.save();ctx.shadowColor='rgba(0,0,0,.14)';ctx.shadowBlur=5*S;rounded(X(365),Y(125),X(110),Y(50),8*S,'#dce2dc','#9da89f',1.5*S);ctx.restore();
 ctx.fillStyle='#b7c1bc';for(const x of [397,443]){ctx.beginPath();ctx.arc(X(x),Y(150),6*S,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#68756e';ctx.lineWidth=1.5*S;ctx.stroke();}
 ctx.strokeStyle=themeColor('--scene-ink','#54283b');ctx.lineWidth=5*S;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(X(397),Y(150));ctx.lineTo(X(440),Y(137));ctx.stroke();ctx.lineCap='butt';
 label('КЛЮЧ',420,112,12,themeColor('--scene-muted','#885d70'),true);label('замкнут',420,190,10,'#78837a');
 // Ammeter in series on right side.
 meter(ammX,ammY,38,'A',I,Math.max(1,Math.ceil(I*1.5)),'#b85c43');
 label('АМПЕРМЕТР',ammX,ammY-54,11,'#536159',true);
 // Resistor with ceramic body, leads and colour bands.
 terminal(rx-half,bottom);terminal(rx+half,bottom);
 wire([[rx-half,bottom],[rx-35,bottom]]);wire([[rx+35,bottom],[rx+half,bottom]]);
 ctx.save();ctx.shadowColor='rgba(0,0,0,.2)';ctx.shadowBlur=7*S;ctx.shadowOffsetY=4*S;
 const rg=ctx.createLinearGradient(0,Y(bottom-20),0,Y(bottom+20));rg.addColorStop(0,'#f5e5c4');rg.addColorStop(.48,'#d9bd8c');rg.addColorStop(1,'#a98a5e');
 rounded(X(rx-36),Y(bottom-18),X(72),Y(36),17*S,rg,'#8e7757',1.6*S);ctx.restore();
 for(const [offset,color] of [[-19,'#9b4e31'],[-7,'#d3a13d'],[7,'#4e5967'],[20,'#b98c46']]){ctx.fillStyle=color;ctx.fillRect(X(rx+offset-3),Y(bottom-17),X(6),Y(34));}
 label('R = '+R+' Ом',rx,bottom+42,13,'#7b572e',true);
 // Voltmeter branch connected in parallel to the resistor terminals.
 wire([[rx-half,bottom],[rx-half,volY],[rx-38,volY]]);
 wire([[rx+half,bottom],[rx+half,volY],[rx+38,volY]]);
 meter(rx,volY,34,'V',U,Math.max(1,U),themeColor('--ui-accent-strong','#a94370'));
 label('ВОЛЬТМЕТР',rx,volY-48,11,'#536159',true);
 // Current carriers follow the actual closed main loop, including the resistor.
 if(I>0){
  const path=[[left,top],[left,150],[420,150],[420,top],[ammX,top],[ammX,bottom],[rx+half,bottom],[rx-half,bottom],[left,bottom],[left,369],[left,242],[left,top]];
  const lengths=[];let total=0;for(let i=1;i<path.length;i++){const d=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);lengths.push(d);total+=d;}
  for(let i=0;i<18;i++){
   let d=((elapsed*Math.min(1.7,.18+I*.09)+i/18)%1)*total,px=path[0][0],py=path[0][1];
   for(let j=0;j<lengths.length;j++){if(d<=lengths[j]){const q=d/lengths[j];px=path[j][0]+(path[j+1][0]-path[j][0])*q;py=path[j][1]+(path[j+1][1]-path[j][1])*q;break;}d-=lengths[j];}
   ctx.save();ctx.shadowColor='#f08a4d';ctx.shadowBlur=7*S;ctx.fillStyle='#e77843';ctx.beginPath();ctx.arc(X(px),Y(py),3.2*S,0,Math.PI*2);ctx.fill();ctx.restore();
  }
 }
 // Measurement strip and Ohm's law result.
 rounded(X(70),Y(430),X(860),Y(28),8*S,'#e6ebe3','#c8d0c7',1*S);
 label('U = '+U.toFixed(2)+' В',95,449,12,themeColor('--ui-accent-strong','#a94370'),true);
 label('R = '+R.toFixed(2)+' Ом',340,449,12,themeColor('--ui-accent-strong','#a94370'),true);
 label('I = U / R = '+I.toFixed(3)+' А',640,449,13,'#b85c43',true);
 label('Ток одинаков во всех элементах последовательной цепи',500,520,12,'#647066',false);
 label('СХЕМА: ИСТОЧНИК → КЛЮЧ → АМПЕРМЕТР → РЕЗИСТОР',500,542,10,'#8a938b',false);
}
let optics3D={renderer:null,scene:null,camera:null,group:null,signature:''};
function opticsMat(color,metalness=.25,roughness=.35,transparent=false,opacity=1){return new THREE.MeshStandardMaterial({color,metalness,roughness,transparent,opacity,side:THREE.DoubleSide});}
function opticsBox(g,x,y,z,sx,sy,sz,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function opticsCylinder(g,x,y,z,r1,r2,len,mat,axis='y'){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,48),mat);m.position.set(x,y,z);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function opticsLine(g,points,color=0xffbd55,dashed=false){const geo=new THREE.BufferGeometry().setFromPoints(points);const mat=dashed?new THREE.LineDashedMaterial({color,dashSize:.12,gapSize:.09}):new THREE.LineBasicMaterial({color});const line=new THREE.Line(geo,mat);if(dashed)line.computeLineDistances();g.add(line);return line;}
function opticsRod(g,a,b,r,mat){const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),20),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;g.add(m);return m;}
function opticsArrow(g,x,y,z,height,mat){const h=Math.abs(height),sign=Math.sign(height)||1;opticsCylinder(g,x,y+sign*h/2,z,.035,.035,h,mat,'y');const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.25,24),mat);tip.position.set(x,y+sign*(h+.12),z);tip.rotation.z=sign<0?Math.PI:0;g.add(tip);}
function opticsMount(g,x,mat,topY=1.70){
 opticsBox(g,x,.66,0,.58,.12,.76,mat);
 opticsRod(g,new THREE.Vector3(x+.31,.72,0),new THREE.Vector3(x+.31,topY,0),.045,mat);
 opticsRod(g,new THREE.Vector3(x+.31,topY,0),new THREE.Vector3(x,topY,0),.04,mat);
 opticsBox(g,x,topY,0,.22,.07,.28,mat);
}
function opticsLens(g,x,kind,glass,metal){
 const profile=kind==='convex'
  ?[new THREE.Vector2(0,-.18),new THREE.Vector2(.29,-.14),new THREE.Vector2(.46,0),new THREE.Vector2(.29,.14),new THREE.Vector2(0,.18)]
  :[new THREE.Vector2(0,-.07),new THREE.Vector2(.38,-.15),new THREE.Vector2(.46,0),new THREE.Vector2(.38,.15),new THREE.Vector2(0,.07)];
 const geo=new THREE.LatheGeometry(profile,96);geo.rotateZ(Math.PI/2);
 const lens=new THREE.Mesh(geo,glass);lens.position.set(x,2.2,0);lens.castShadow=true;g.add(lens);
 // The retaining rings sit on the two actual faces of the lens, not off to its sides.
 for(const side of [-1,1]){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.485,.022,12,96),metal);
  ring.position.set(x+side*.205,2.2,0);ring.rotation.y=Math.PI/2;g.add(ring);
 }
 opticsMount(g,x,metal);return lens;
}
function opticsFlashlight(g,aperture,direction,dark,metal,glass){
 const dir=direction.clone().normalize(),unit=new THREE.Vector3(1,0,0);
 const body=new THREE.Group();body.position.copy(aperture).addScaledVector(dir,-.43);
 body.rotation.z=Math.atan2(dir.y,dir.x);g.add(body);
 const caseMat=dark;
 const shell=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.82,48),caseMat);
 shell.rotation.z=Math.PI/2;shell.position.x=-.02;shell.castShadow=true;body.add(shell);
 const rear=new THREE.Mesh(new THREE.CylinderGeometry(.145,.145,.07,40),metal);
 rear.rotation.z=Math.PI/2;rear.position.x=-.445;body.add(rear);
 for(const x of [-.27,.23]){
  const rib=new THREE.Mesh(new THREE.TorusGeometry(.17,.018,8,48),metal);
  rib.rotation.y=Math.PI/2;rib.position.x=x;body.add(rib);
 }
 const bezel=new THREE.Mesh(new THREE.TorusGeometry(.125,.035,12,56),metal);
 bezel.rotation.y=Math.PI/2;bezel.position.x=.405;body.add(bezel);
 const lensDisc=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.025,40),glass);
 lensDisc.rotation.z=Math.PI/2;lensDisc.position.x=.41;body.add(lensDisc);
 const switchCap=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.035,24),metal);
 switchCap.position.set(-.05,.17,0);body.add(switchCap);
 const postTop=Math.max(.9,body.position.y-.18),postLength=Math.max(.18,postTop-.75);
 opticsBox(g,body.position.x,.68,0,.58,.10,.5,dark);
 opticsCylinder(g,body.position.x,.75+postLength/2,0,.038,.038,postLength,metal,'y');
 opticsBox(g,body.position.x,postTop,0,.28,.07,.28,metal);
 return body;
}
function opticsRay(g,a,b,color=0xffbd55,r=.018,arrow=true){
 const curve=new THREE.CatmullRomCurve3([a,b]);
 const halo=new THREE.Mesh(new THREE.TubeGeometry(curve,24,r*3.2,8,false),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.22,depthWrite:false}));
 const core=new THREE.Mesh(new THREE.TubeGeometry(curve,24,Math.max(.008,r*.72),8,false),new THREE.MeshBasicMaterial({color}));
 g.add(halo,core);
 if(arrow){
  const d=new THREE.Vector3().subVectors(b,a).normalize();
  const tip=new THREE.Mesh(new THREE.ConeGeometry(r*3.2,r*7,16),new THREE.MeshBasicMaterial({color}));
  tip.position.copy(b);tip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);g.add(tip);
 }
}function opticsRail(g,metal,dark){opticsBox(g,0,.42,0,8.5,.20,1.12,dark);opticsBox(g,0,.55,0,8.35,.08,.92,metal);for(let i=0;i<=40;i++){const x=-4+i*.2;opticsBox(g,x,.602,.48,.012,i%5===0?.10:.045,.018,dark);}for(let x=-3.8;x<=3.81;x+=.4)opticsBox(g,x,.602,-.48,.018,.045,.018,dark);for(const x of [-3.1,0,3.1]){opticsBox(g,x,.16,-.32,.22,.52,.22,dark);opticsBox(g,x,.16,.32,.22,.52,.22,dark);}}

function setupOptics3D(){
 if(!window.THREE)return false;
 const sim=document.querySelector('.sim');if(!sim)return false;
 let layer=document.getElementById('optics3DCanvas');
 if(!layer){layer=document.createElement('canvas');layer.id='optics3DCanvas';layer.setAttribute('aria-hidden','true');sim.insertBefore(layer,canvas);}
 sim.style.position='relative';layer.style.position='absolute';layer.style.left='0';
 layer.style.top=(sim.querySelector('.sim-head')?.offsetHeight||44)+'px';
 layer.style.width='100%';layer.style.height=canvas.clientHeight+'px';layer.style.zIndex='0';layer.style.pointerEvents='none';
 canvas.style.position='relative';canvas.style.zIndex='1';canvas.style.background='transparent';
 if(!optics3D.renderer){
  try{
   optics3D.renderer=new THREE.WebGLRenderer({canvas:layer,antialias:true,alpha:true});
   optics3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
   optics3D.renderer.shadowMap.enabled=true;optics3D.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
   optics3D.renderer.outputEncoding=THREE.sRGBEncoding;
   optics3D.renderer.toneMapping=THREE.ACESFilmicToneMapping;optics3D.renderer.toneMappingExposure=1.08;
  }catch(e){return false;}
 }
 const signature=active+'|'+JSON.stringify(values);
 if(optics3D.signature!==signature){
  const scene=new THREE.Scene();scene.background=new THREE.Color(themeColor('--scene-bg','#fff7fa'));scene.fog=new THREE.Fog(themeColor('--scene-bg','#fff7fa'),15,27);
  const camera=new THREE.PerspectiveCamera(33,1,.1,60);camera.position.set(0,4.0,11.7);camera.lookAt(0,1.97,0);
  scene.add(new THREE.HemisphereLight(0xeaf4ff,0x69737b,2.0));
  const key=new THREE.DirectionalLight(0xfff3dc,3.1);key.position.set(-4,8,6);key.castShadow=true;key.shadow.mapSize.set(1536,1536);scene.add(key);
  const fill=new THREE.DirectionalLight(0xc5e4ff,1.4);fill.position.set(5,4,-5);scene.add(fill);
  const group=new THREE.Group();scene.add(group);
  const steel=opticsMat('#8d9ba3',.86,.24),dark=opticsMat('#27343b',.78,.31),brass=opticsMat('#b58a4d',.78,.24);
  const glass=new THREE.MeshPhysicalMaterial({color:'#b8e9f5',metalness:.02,roughness:.07,transmission:.82,transparent:true,opacity:.42,thickness:.45,ior:1.5,clearcoat:1,clearcoatRoughness:.05,side:THREE.DoubleSide});
  const mirrorMat=opticsMat('#d9edf3',1,.045),screenMat=opticsMat('#f5f2e8',.02,.8),red=opticsMat('#c94f43',.45,.28);
  opticsRail(group,steel,dark);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),opticsMat('#d9dfe1',.05,.85));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.01;ground.receiveShadow=true;scene.add(ground);
  const axisY=2.2,zero=new THREE.Vector3(0,axisY,0);
  const addScreen=(x)=>{opticsBox(group,x,axisY,0,.07,3.05,1.0,screenMat);opticsBox(group,x-.05,axisY,0,.12,3.12,.08,dark);opticsBox(group,x,.69,0,.34,.12,.56,dark);};
  if(active==='reflection'){
   // The mirror is tilted; the incident angle is the angle between the incoming ray
   // (backward extension toward the source) and the normal to the mirror.
   const alpha=values.ar*Math.PI/180,hit=zero.clone(),len=3.25;
   opticsMount(group,0,steel,1.05);
   const mirror=opticsBox(group,0,axisY,0,.075,2.25,.88,mirrorMat);
   mirror.rotation.z=alpha;
   const backing=opticsBox(group,-.06,axisY,.46,.18,2.3,.08,dark);backing.rotation.z=alpha;
   const source=new THREE.Vector3(3.35,axisY,0);
   const reflected=new THREE.Vector3(Math.cos(2*alpha),Math.sin(2*alpha),0);
   opticsRay(group,source,hit,0xfff0c2,.045);
   opticsRay(group,hit,hit.clone().addScaledVector(reflected,3.5),0xffc247,.038);
   const normalEnd=new THREE.Vector3(1.9*Math.cos(alpha),axisY+1.9*Math.sin(alpha),0);
   opticsLine(group,[hit,normalEnd],0x315e76,true);
   const arcPts=[];for(let i=0;i<=28;i++){const t=alpha*i/28;arcPts.push(new THREE.Vector3(.82*Math.cos(t),axisY+.82*Math.sin(t),.035));}
   opticsLine(group,arcPts,0xd18a19);
  }else if(active==='optics'){
   // A clear aquarium with water to the right of a vertical air/water boundary.
   // The source is low on the table; the beam enters water at angle alpha.
   const alpha=values.alpha*Math.PI/180,n1=values.n1,n2=1.5;
   const beta=Math.asin(Math.max(-1,Math.min(1,n1*Math.sin(alpha)/n2)));
   const tankLeft=0,tankRight=4.0,tankBottom=.68,tankTop=3.72,tankHeight=tankTop-tankBottom;
   const waterMat=new THREE.MeshPhysicalMaterial({color:'#159bd0',metalness:0,roughness:.1,transparent:true,opacity:.38,transmission:.18,thickness:.8,side:THREE.DoubleSide});
   const water=new THREE.Mesh(new THREE.BoxGeometry(tankRight-tankLeft,tankHeight,.92),waterMat);
   water.position.set((tankLeft+tankRight)/2,(tankTop+tankBottom)/2,0);water.castShadow=true;group.add(water);
   const rim=opticsMat('#9eb9c2',.55,.22);
   opticsBox(group,(tankLeft+tankRight)/2,tankBottom,0,tankRight-tankLeft,.08,1.02,rim);
   opticsBox(group,tankRight,(tankTop+tankBottom)/2,0,.07,tankHeight,1.02,rim);
   opticsBox(group,(tankLeft+tankRight)/2,tankTop,0,tankRight-tankLeft,.07,1.02,rim);
   opticsBox(group,tankLeft,(tankTop+tankBottom)/2,0,.045,tankHeight,1.02,opticsMat('#d4e5e9',.1,.2,true,.25));
   opticsLine(group,[new THREE.Vector3(0,tankBottom,0),new THREE.Vector3(0,tankTop,0)],0x198bb9);
   const hit=zero.clone(),len=2.85;
   const source=new THREE.Vector3(-len*Math.cos(alpha),axisY-len*Math.sin(alpha),0);
   const incoming=new THREE.Vector3(Math.cos(alpha),Math.sin(alpha),0);
   const outgoing=new THREE.Vector3(Math.cos(beta),Math.sin(beta),0);
   opticsFlashlight(group,source,incoming,dark,brass,glass);
   opticsRay(group,source,hit,0xffa51e,.038);
   opticsRay(group,hit,hit.clone().addScaledVector(outgoing,3.65),0x23c7f1,.038);
   opticsLine(group,[new THREE.Vector3(-1.65,axisY,0),new THREE.Vector3(1.7,axisY,0)],0x315e76,true);
   opticsLine(group,[hit,new THREE.Vector3(1.4,axisY,0)],0x315e76,true);
   const arcA=[];for(let i=0;i<=24;i++){const t=alpha*i/24;arcA.push(new THREE.Vector3(-.72*Math.cos(t),axisY-.72*Math.sin(t),.035));}
   opticsLine(group,arcA,0xd18a19);
   const arcB=[];for(let i=0;i<=24;i++){const t=beta*i/24;arcB.push(new THREE.Vector3(.72*Math.cos(t),axisY+.72*Math.sin(t),.035));}
   opticsLine(group,arcB,0x168bb9);
  }else if(active==='lens'||active==='diverging'){
   const collecting=active==='lens',f=collecting?values.fl:-values.fd,d=collecting?values.do:values.dd;
   const denominator=1/f-1/d,atFocus=Math.abs(denominator)<.0001;
   const imageDistance=atFocus?(collecting?100:-100):1/denominator;
   const scale=.045,objectX=-Math.max(.45,Math.min(2.85,d*scale));
   const fScaled=f*scale,imgX=Math.max(-3.65,Math.min(3.65,imageDistance*scale));
   const objectHeight=.78,objectY=axisY+objectHeight,objectTip=new THREE.Vector3(objectX,objectY,0);
   const magnification=Math.max(-1.55,Math.min(1.55,-imageDistance/d)),imageHeight=objectHeight*magnification;
   const imageY=axisY+imageHeight;
   opticsLens(group,0,collecting?'convex':'concave',glass,steel);
   addScreen(3.72);
   // The red arrow is the real object. Principal rays start at its tip.
   opticsArrow(group,objectX,axisY,0,objectHeight,red);
   opticsLine(group,[new THREE.Vector3(-3.9,axisY,0),new THREE.Vector3(3.55,axisY,0)],0x89979b,true);
   const lensTop=new THREE.Vector3(0,objectY,0),lensCenter=new THREE.Vector3(0,axisY,0);
   const imagePoint=new THREE.Vector3(imgX,imageY,0);
   // Ray 1: parallel to the principal axis before the lens; after refraction it passes through the image point.
   opticsRay(group,objectTip,lensTop,0xe2a13b,.022);
   const slope1=(imageY-objectY)/(Math.abs(imgX)<.001?3.65:imgX);
   opticsRay(group,lensTop,new THREE.Vector3(3.5,objectY+slope1*3.5,0),0xe2a13b,.022);
   // Ray 2: through the optical centre, without changing direction.
   opticsRay(group,objectTip,lensCenter,0x239dbd,.022);
   const slope2=(axisY-objectY)/(-objectX);
   opticsRay(group,lensCenter,new THREE.Vector3(3.5,axisY+slope2*3.5,0),0x239dbd,.022);
   // Ray 3: through the near focus (or aimed at the far focus for a diverging lens).
   const focusX=collecting?-Math.abs(fScaled):Math.abs(fScaled);
   if(Math.abs(focusX-objectX)>.06){
    const t=-objectX/(focusX-objectX);
    const yAtLens=objectY+(axisY-objectY)*t;
    const thirdHit=new THREE.Vector3(0,yAtLens,0);
    opticsRay(group,objectTip,thirdHit,0x547fbd,.022);
    opticsRay(group,thirdHit,new THREE.Vector3(3.5,yAtLens,0),0x547fbd,.022);
    if(imageDistance<0)opticsLine(group,[imagePoint,thirdHit],0x547fbd,true);
   }
   if(imageDistance<0){
    opticsLine(group,[imagePoint,lensTop],0xe2a13b,true);
    opticsLine(group,[imagePoint,lensCenter],0x239dbd,true);
   }
   opticsArrow(group,imgX,axisY,0,imageHeight,imageDistance>0?brass:red);
   // Focal markers are mirrored around the lens: one on each side at |f|.
   const focalMark=Math.max(.15,Math.min(3.2,Math.abs(fScaled)));
   [-1,1].forEach(side=>opticsCylinder(group,side*focalMark,.72,0,.045,.045,.12,brass,'y'));
  }else if(active==='prism'){
   const prismShape=(halfWidth,up)=>{const sh=new THREE.Shape();if(up){sh.moveTo(-halfWidth,-.72);sh.lineTo(halfWidth,-.72);sh.lineTo(0,.82);}else{sh.moveTo(-halfWidth,.72);sh.lineTo(halfWidth,.72);sh.lineTo(0,-.82);}sh.closePath();return sh;};
   const halfWidth=.72*Math.tan(values.dp*Math.PI/360)/Math.tan(20*Math.PI/180);
   const prismGeo1=new THREE.ExtrudeGeometry(prismShape(halfWidth,true),{depth:1.02,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.055,bevelThickness:.055});
   const prismGeo2=new THREE.ExtrudeGeometry(prismShape(halfWidth,false),{depth:1.02,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.055,bevelThickness:.055});
   // Give both prisms a visible glass body plus a bright optical-glass edge.
   const prismGlass=new THREE.MeshPhongMaterial({color:'#86cde3',specular:'#ffffff',shininess:110,transparent:true,opacity:.48,side:THREE.DoubleSide,depthWrite:false});
   const prismEdge=new THREE.LineBasicMaterial({color:'#e4fbff',transparent:true,opacity:.98});
   const prism1=new THREE.Mesh(prismGeo1,prismGlass),prism2=new THREE.Mesh(prismGeo2,prismGlass);
   prism1.position.set(-1.85,axisY,-.51);prism2.position.set(1.62,axisY,-.51);
   prism1.castShadow=prism2.castShadow=true;
   const edge1=new THREE.LineSegments(new THREE.EdgesGeometry(prismGeo1,8),prismEdge);
   const edge2=new THREE.LineSegments(new THREE.EdgesGeometry(prismGeo2,8),prismEdge);
   edge1.position.copy(prism1.position);edge2.position.copy(prism2.position);
   group.add(prism1,prism2,edge1,edge2);
   const secondPrismX=1.62,combineX=3.08;
   opticsMount(group,-1.85,steel,1.42);opticsMount(group,secondPrismX,steel,1.42);
   // Spectrum remains separated through the inverted prism; it recombines only beyond its far face.
   opticsRay(group,new THREE.Vector3(-4.05,axisY,0),new THREE.Vector3(-2.22,axisY,0),0xffffff,.045);
   const spectrum=[0xe34b42,0xf08b32,0xe9cb42,0x58a96b,0x3999c4,0x5367b7,0x8658a6];
   spectrum.forEach((c,i)=>{
    const off=(i-3)*(.075+(values.dp-20)*.001);
    const fanStart=new THREE.Vector3(-1.43,axisY,0),fanEnd=new THREE.Vector3(.48,axisY+off,0);
    const combinePoint=new THREE.Vector3(combineX,axisY,0);
    opticsRay(group,fanStart,fanEnd,c,.018);
    opticsRay(group,fanEnd,combinePoint,c,.018);
   });
   opticsRay(group,new THREE.Vector3(combineX,axisY,0),new THREE.Vector3(4.05,axisY,0),0xffffff,.045);
  }else if(active==='mirrors'){
   opticsMount(group,0,steel,1.05);
   opticsBox(group,0,axisY,0,.075,2.35,.88,mirrorMat);
   opticsBox(group,-.06,axisY,.46,.18,2.4,.08,dark);
   const d=Math.max(.75,Math.min(2.8,values.dm/80*2.8)),y=axisY+values.my/35*.68,h=.88;
   const objectTip=new THREE.Vector3(-d,y+h,0),imageTip=new THREE.Vector3(d,y+h,0);
   opticsArrow(group,-d,y,0,h,red);opticsArrow(group,d,y,0,h,brass);
   opticsLine(group,[new THREE.Vector3(-3.8,axisY,0),new THREE.Vector3(3.8,axisY,0)],0x89979b,true);
   // Two rays leave the object, reflect at the mirror and appear to originate at its virtual image.
   [-.28,.28].forEach((off,i)=>{
    const hit=new THREE.Vector3(0,y+h+off,0),color=i?0x299fbe:0xffb33e;
    const reflectedEnd=new THREE.Vector3(-3.7,hit.y+(hit.y-objectTip.y)*(3.7/d),0);
    opticsRay(group,objectTip,hit,color,.021);
    opticsRay(group,hit,reflectedEnd,color,.021);
    opticsLine(group,[hit,imageTip],color,true);
   });
  }
  optics3D.scene=scene;optics3D.camera=camera;optics3D.group=group;optics3D.signature=signature;
 }
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return true;
 layer.style.visibility='visible';optics3D.renderer.setSize(r.width,r.height,false);
 optics3D.camera.aspect=r.width/r.height;optics3D.camera.updateProjectionMatrix();
 optics3D.renderer.render(optics3D.scene,optics3D.camera);return true;
}
function drawOptics(w,h){
 ctx.clearRect(0,0,w,h);
 if(!setupOptics3D()){ctx.fillStyle=themeColor('--scene-bg','#fff7fa');ctx.fillRect(0,0,w,h);text('Для объёмной оптической установки нужен WebGL',24,36,13,themeColor('--scene-ink','#54283b'),true);return;}
 if(active==='reflection'){
  text('ПАДАЮЩИЙ ЛУЧ',w*.06,h*.15,12,'#a36b13',true);
  text('N — нормаль к поверхности зеркала',w*.06,h*.21,12,'#315e76',true);
  text('α = β · углы отсчитываются от нормали',w*.06,h*.27,12,'#a36b13',true);
 }else if(active==='optics'){
  text('ВОЗДУХ',w*.06,h*.76,12,'#52636b',true);
  text('ВОДА · n₂ = 1,50',w*.68,h*.18,12,'#167da5',true);
  text('α',w*.29,h*.68,15,'#a36b13',true);
  text('β',w*.58,h*.38,15,'#167da5',true);
 }else if(active==='lens'||active==='diverging'){
  text('ПРЕДМЕТ',w*.08,h*.19,12,'#c94f43',true);
  text('ЛИНЗА',w*.47,h*.13,12,'#315e76',true);
  const virtualImage=(1/(active==='lens'?values.fl:-values.fd)-1/(active==='lens'?values.do:values.dd))<0;
  text(imageText(),virtualImage?w*.23:w*.70,h*.19,12,'#a36b13',true);
 }else if(active==='mirrors'){
  text('ПРЕДМЕТ',w*.08,h*.18,12,'#c94f43',true);
  text('ПЛОСКОЕ ЗЕРКАЛО',w*.43,h*.13,12,'#315e76',true);
  text('МНИМОЕ ИЗОБРАЖЕНИЕ',w*.70,h*.18,11,'#a36b13',true);
 }else if(active==='prism'){
  text('БЕЛЫЙ СВЕТ',w*.04,h*.22,12,'#52636b',true);
  text('1 · РАЗЛОЖЕНИЕ',w*.27,h*.13,12,'#315e76',true);
  text('СПЕКТР',w*.48,h*.13,12,'#a36b13',true);
  text('2 · СОЕДИНЕНИЕ ЦВЕТОВ',w*.69,h*.13,11,'#315e76',true);
  text('СНОВА БЕЛЫЙ ЛУЧ',w*.82,h*.22,11,'#52636b',true);
 }
}
function imageText(){const d=active==='lens'?values.do:values.dd,f=active==='lens'?values.fl:-values.fd;return 1/f-1/d>0?'ДЕЙСТВИТЕЛЬНОЕ ИЗОБРАЖЕНИЕ':'МНИМОЕ ИЗОБРАЖЕНИЕ';}
function calcCollision(){const m1=values.m1,m2=values.m2,u1=values.v1,u2=values.v2;if(active==='collision'&&collisionMode==='inelastic'){const v=(m1*u1+m2*u2)/(m1+m2);return [v,v];}return [((m1-m2)*u1+2*m2*u2)/(m1+m2),((m2-m1)*u2+2*m1*u1)/(m1+m2)];}
function drawConservation(w,h){
 if(active==='collision'){
  ctx.clearRect(0,0,w,h);
  renderDynamics3D();
  const [v1f,v2f]=calcCollision(),p0=values.m1*values.v1+values.m2*values.v2;
  const k0=.5*values.m1*values.v1**2+.5*values.m2*values.v2**2;
  const kf=.5*values.m1*v1f**2+.5*values.m2*v2f**2;
  const d=dynamics3D,vel1=elapsed>=((values.v1>values.v2)?(Math.max(20,canvas.clientWidth*.46-44))/(8*(values.v1-values.v2)):Infinity)?v1f:values.v1;
  const vel2=elapsed>=((values.v1>values.v2)?(Math.max(20,canvas.clientWidth*.46-44))/(8*(values.v1-values.v2)):Infinity)?v2f:values.v2;
  const px1=d.collisionCart1?w*.5+d.collisionCart1.position.x*w*.14:w*.32;
  const px2=d.collisionCart2?w*.5+d.collisionCart2.position.x*w*.14:w*.68;
  const py=h*.57,scale=Math.min(12,h*.13/Math.max(Math.abs(vel1),Math.abs(vel2),1));
  drawArrow(px1,py,Math.abs(vel1)*scale,0,themeColor('--ui-accent-strong','#a94370'),Math.sign(vel1)||1,0);
  drawArrow(px2,py,Math.abs(vel2)*scale,0,themeColor('--ui-accent','#d96f9b'),Math.sign(vel2)||1,0);
  text('p до = '+p0.toFixed(2)+' кг·м/с',w*.07,h*.84,13,themeColor('--ui-accent-strong','#a94370'),true);
  text('Eк до = '+k0.toFixed(2)+' Дж · Eк после = '+kf.toFixed(2)+' Дж',w*.07,h*.89,12);
  const tc=(values.v1>values.v2)?(Math.max(20,canvas.clientWidth*.46-44))/(8*(values.v1-values.v2)):Infinity;
  const collided=elapsed>=tc;
  text(collided?(collisionMode==='elastic'?'Упругое столкновение · тела разлетаются':'Абсолютно неупругое · тела движутся вместе'):(values.v1>values.v2?'Тележки сближаются · наблюдай момент контакта':'Тележки не сближаются при выбранных скоростях'),w*.07,h*.95,11,themeColor('--ui-accent-strong','#a94370'),true);
  return;
 }
  if(active==='impulse'){
  renderDynamics3D();
  const m=values.mi,F=values.Fi,dt=values.ti,v0=values.v0i,a=F/m,J=F*dt,t=elapsed;
  const tAct=Math.min(t,dt),vf=v0+a*dt,vNow=t<=dt?v0+a*tAct:vf;
  const displacement=t<=dt?v0*tAct+.5*a*tAct*tAct:v0*dt+.5*a*dt*dt+vf*(t-dt);
  const d=dynamics3D,px=d.impulseCart?w*.5+d.impulseCart.position.x*w*.14:w*.34,py=h*.53;
  const vectorScale=Math.min(9,h*.11/Math.max(1,Math.abs(vNow),F/Math.max(m,1)));
  if(F>0&&t<=dt){const fl=Math.min(w*.16,22+F*1.35);drawArrow(px,py-48,fl,0,'#d58a36',1,0);text('F = '+F.toFixed(1)+' Н',px+fl+7,py-52,12,'#a86d29',true);}
  if(Math.abs(vNow)>.02){const vl=Math.min(w*.15,14+Math.abs(vNow)*vectorScale);drawArrow(px,py-72,vl,0,'#4d8991',Math.sign(vNow),0);text('v = '+vNow.toFixed(1)+' м/с',px+Math.sign(vNow)*(vl+7),py-76,12,'#3e727a',true);}
  const activeForce=t<=dt&&F>0;
  text(activeForce?'Сила действует на тележку':'Действие силы завершено · тележка движется по инерции',w*.07,h*.91,11,'#526157',true);
  text('J = F·Δt = '+J.toFixed(2)+' Н·с',w*.07,h*.95,12,themeColor('--ui-accent-strong','#a94370'),true);
  return;
 }
 grid(w,h);
 const y=h*.65;
 ctx.strokeStyle='#92978e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(w*.1,y+28);ctx.lineTo(w*.9,y+28);ctx.stroke();

 const [v1f,v2f]=calcCollision(),p0=values.m1*values.v1+values.m2*values.v2,k0=.5*values.m1*values.v1**2+.5*values.m2*values.v2**2,kf=.5*values.m1*v1f**2+.5*values.m2*v2f**2;
 const scale=8,margin=30,rad=22,start1=w*.27,start2=w*.73,approach=values.v1>values.v2,tc=approach?((start2-start1-2*rad)/(scale*(values.v1-values.v2))):Infinity,collided=active==='collision'&&approach&&elapsed>=tc;
 let x1,x2,vel1=values.v1,vel2=values.v2;
 if(active==='collision'&&approach){if(!collided){x1=start1+scale*values.v1*elapsed;x2=start2+scale*values.v2*elapsed;}else{const xc=start1+scale*values.v1*tc,after=elapsed-tc;x1=xc+scale*v1f*after;x2=xc+2*rad+scale*v2f*after;vel1=v1f;vel2=v2f;}}
 else if(active==='collision'){x1=start1+scale*values.v1*elapsed;x2=start2+scale*values.v2*elapsed;}
 else{x1=start1;x2=start2;}
 if(active==='collision'&&approach&&collided&&x2-x1<2*rad){const mid=(x1+x2)/2;x1=mid-rad;x2=mid+rad;}
 if(active==='collision'){const minX=margin+rad,maxX=w-margin-rad;if(x1<minX){const sh=minX-x1;x1+=sh;x2+=sh;}if(x2>maxX){const sh=x2-maxX;x1-=sh;x2-=sh;}}
 ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.beginPath();ctx.arc(x1,y,rad,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=themeColor('--ui-accent','#d96f9b');ctx.beginPath();ctx.arc(x2,y,rad,0,Math.PI*2);ctx.fill();
 if(active==='collision'){drawArrow(x1,y-36,Math.min(80,Math.abs(vel1)*7),0,themeColor('--ui-accent-strong','#a94370'),Math.sign(vel1)||1,0);drawArrow(x2,y-36,Math.min(80,Math.abs(vel2)*7),0,themeColor('--ui-accent','#d96f9b'),Math.sign(vel2)||1,0);text(collided?(collisionMode==='elastic'?'Упругое столкновение — разлёт':'Абсолютно неупругое — совместное движение'):'До столкновения: тела движутся навстречу',w*.08,88,13,themeColor('--ui-accent-strong','#a94370'),true);}
 else{drawArrow(x1,y-36,Math.min(80,Math.abs(values.v1)*7),0,themeColor('--ui-accent-strong','#a94370'),Math.sign(values.v1)||1,0);drawArrow(x2,y-36,Math.min(80,Math.abs(values.v2)*7),0,themeColor('--ui-accent','#d96f9b'),Math.sign(values.v2)||1,0);text('Начальные импульсы двух тел (без анимации столкновения)',w*.08,88,13,themeColor('--ui-accent-strong','#a94370'),true);}
 text('p до = '+p0.toFixed(2)+' кг·м/с',w*.08,35,14,themeColor('--ui-accent-strong','#a94370'),true);
 text('Eк до = '+k0.toFixed(2)+' Дж · Eк после = '+kf.toFixed(2)+' Дж',w*.08,58,13);
}
function drawSpringBench(w,h){
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const rect=(x,y,ww,hh,fill)=>{ctx.fillStyle=fill;ctx.fillRect(X(x),Y(y),X(ww),Y(hh));};
 const round=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),Math.max(2,r*S));ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const line=(x1,y1,x2,y2,color,width=2)=>{ctx.beginPath();ctx.moveTo(X(x1),Y(y1));ctx.lineTo(X(x2),Y(y2));ctx.strokeStyle=color;ctx.lineWidth=width*S;ctx.stroke();};
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){line(x,82,x,530,themeColor('--scene-grid','#f0d7e1'),.8);}for(let y=90;y<530;y+=24){line(20,y,980,y,themeColor('--scene-grid','#f0d7e1'),.8);}ctx.restore();
 ctx.save();ctx.shadowColor="rgba(35,45,38,.22)";ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;round(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 round(42,34,916,46,8,themeColor('--scene-ink','#54283b'),"#25312c",1);
 t("ЛАБОРАТОРНЫЙ СТЕНД · ЗАКОН ГУКА",62,62,18,"#f4f2e8",true);
 const k=values.k,dx=values.dx,F=-k*dx;
 const y=300,wallX=205,zeroX=625,travel=Math.max(-115,Math.min(115,dx*185)),blockX=zeroX+travel;
 // Heavy optical-bench base and calibrated guide rail.
 ctx.save();ctx.shadowColor="rgba(40,48,42,.22)";ctx.shadowBlur=10*S;ctx.shadowOffsetY=5*S;round(112,430,780,24,5,themeColor('--scene-ink','#54283b'),"#39463f",1.5);ctx.restore();
 const rail=ctx.createLinearGradient(0,Y(430),0,Y(448));rail.addColorStop(0,"#e7e9e3");rail.addColorStop(.35,"#87948c");rail.addColorStop(1,"#4d5a53");round(120,424,764,13,3,rail,"#536158",1);
 for(let i=0;i<=24;i++){const xx=160+i*28;line(xx,438,xx, i%4===0?461:450,"#7d8981",i%4===0?1.8:1);}
 // Thick steel upright with a bolted foot and machined clamp.
 const steel=ctx.createLinearGradient(X(155),0,X(225),0);steel.addColorStop(0,"#46534d");steel.addColorStop(.18,"#d6ddd6");steel.addColorStop(.45,"#8d9991");steel.addColorStop(.72,"#c6cec6");steel.addColorStop(1,"#536159");
 round(158,174,64,270,7,steel,"#46534d",2);
 round(146,410,88,22,4,themeColor('--scene-muted','#885d70'),"#3f4b44",1.5);
 for(const bx of [160,220]){ctx.beginPath();ctx.arc(X(bx),Y(420),4*S,0,Math.PI*2);ctx.fillStyle="#dce1dc";ctx.fill();ctx.strokeStyle=themeColor('--scene-ink','#54283b');ctx.lineWidth=1*S;ctx.stroke();}
 // Adjustable clamp jaw and its locking screws.
 round(205,258,58,82,6,"#65736b","#3e4b44",1.5);
 round(211,267,20,64,3,"#d2d9d2","#758179",1);
 for(const yy of [276,322]){ctx.beginPath();ctx.arc(X(236),Y(yy),5*S,0,Math.PI*2);ctx.fillStyle="#d9ded8";ctx.fill();ctx.strokeStyle="#66736a";ctx.lineWidth=1.2*S;ctx.stroke();line(232,yy,240,yy,themeColor('--scene-ink','#54283b'),1);}
 // Fixed spring hook and a dark mounting pin.
 round(250,289,30,22,4,"#7d8980","#46534d",1.2);
 ctx.beginPath();ctx.arc(X(278),Y(y),7*S,0,Math.PI*2);ctx.fillStyle="#56635b";ctx.fill();ctx.strokeStyle="#dce1da";ctx.lineWidth=2*S;ctx.stroke();
 // Spring: a continuous helical steel wire with shaded body and bright specular edge.
 const startX=282,endX=blockX-42,coilCount=15,amp=20,steps=coilCount*24;
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 ctx.beginPath();for(let i=0;i<=steps;i++){const p=i/steps,xx=startX+(endX-startX)*p,yy=y+Math.sin(p*coilCount*Math.PI*2)*amp; if(i===0)ctx.moveTo(X(xx),Y(yy));else ctx.lineTo(X(xx),Y(yy));}
 const wireGrad=ctx.createLinearGradient(0,Y(y-amp),0,Y(y+amp));wireGrad.addColorStop(0,"#f5f6ef");wireGrad.addColorStop(.22,"#8e9b91");wireGrad.addColorStop(.5,"#47564e");wireGrad.addColorStop(.76,"#d5ddd4");wireGrad.addColorStop(1,"#66746b");
 ctx.strokeStyle="rgba(35,45,39,.32)";ctx.lineWidth=9*S;ctx.translate(0,4*S);ctx.stroke();ctx.translate(0,-4*S);
 ctx.strokeStyle=wireGrad;ctx.lineWidth=6*S;ctx.stroke();
 ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=1.4*S;ctx.translate(0,-1.4*S);ctx.stroke();ctx.restore();
 // Moving mass: machined steel block with bevels, inset face and fasteners.
 const bw=94,bh=112,bx=blockX-bw/2,by=y-bh/2;
 ctx.save();ctx.shadowColor="rgba(30,40,34,.28)";ctx.shadowBlur=13*S;ctx.shadowOffsetY=7*S;round(bx,by,bw,bh,10,"#738078","#3f4c45",2);ctx.restore();
 const face=ctx.createLinearGradient(X(bx),Y(by),X(bx+bw),Y(by+bh));face.addColorStop(0,"#dce2dc");face.addColorStop(.22,"#aab5ad");face.addColorStop(.58,"#7e8b82");face.addColorStop(1,"#46544c");round(bx+7,by+7,bw-14,bh-14,7,face,"rgba(255,255,255,.52)",1);
 round(bx+18,by+17,bw-36,7,3,"rgba(245,248,241,.78)",null);
 // Mass identification plate.
 round(bx+20,by+38,bw-40,34,4,"#65736b","#3f4b44",1);
 t("m",blockX-6,by+60,17,"#f2f3ec",true);
 for(const [xx,yy] of [[bx+12,by+12],[bx+bw-12,by+12],[bx+12,by+bh-12],[bx+bw-12,by+bh-12]]){ctx.beginPath();ctx.arc(X(xx),Y(yy),3.3*S,0,Math.PI*2);ctx.fillStyle="#e1e6df";ctx.fill();ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=1*S;ctx.stroke();}
 // Position reference and ruler.
 ctx.save();ctx.setLineDash([7*S,6*S]);line(zeroX,176,zeroX,420,"#89968d",1.5);ctx.restore();
 t("x = 0",zeroX-16,164,11,"#68766d",true);
 line(278,470,900,470,themeColor('--scene-ink','#54283b'),3);
 for(let i=0;i<=20;i++){const xx=278+i*31;line(xx,470,xx, i%5===0?494:482,"#7d8981",i%5===0?2:1);}
 // Deflection bracket with end stops.
 line(zeroX,505,blockX,505,"#d18b36",2.5);line(zeroX,497,zeroX,513,"#d18b36",2);line(blockX,497,blockX,513,"#d18b36",2);
 t("Δx = "+dx.toFixed(2)+" м",(zeroX+blockX)/2-38,531,13,"#a96d28",true);
 // Force vector points toward equilibrium; magnitude follows Hooke's law.
 const fl=Math.min(125,Math.abs(F)*2.1),dir=F>=0?1:-1;
 if(fl>2){const ax=blockX,ay=by+bh+34;line(ax,ay,ax+dir*fl,ay,"#c95149",4);const tip=ax+dir*fl;line(tip,ay,tip-dir*13,ay-8,"#c95149",3);line(tip,ay,tip-dir*13,ay+8,"#c95149",3);t("Fупр",tip+dir*8,ay-10,13,"#a9433d",true);}
 t("Fупр = "+F.toFixed(1)+" Н",74,126,15,"#9c4a40",true);
 round(55,488,890,30,7,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);t("Fупр = −kx  ·  направление силы — к положению равновесия",78,509,14,themeColor('--scene-ink','#54283b'),true);
}



function drawFrictionTrolley(cx,railY,scale=1){
 const s=scale,top=railY-31*s,bw=76*s,bh=13*s;
 ctx.save();
 // Ground-contact shadow.
 ctx.fillStyle="rgba(28,38,33,.19)";ctx.beginPath();ctx.ellipse(cx,railY+2*s,52*s,7*s,0,0,Math.PI*2);ctx.fill();
 // Four wheels in side elevation, with rubber tyres, metal hubs and axle.
 for(const dx of [-27,27]){
  const cy=railY-9*s,r=9*s;
  const tire=ctx.createRadialGradient(cx+dx-2*s,cy-3*s,1*s,cx+dx,cy,r);
  tire.addColorStop(0,"#707b75");tire.addColorStop(.38,"#27312d");tire.addColorStop(1,"#111916");
  ctx.fillStyle=tire;ctx.beginPath();ctx.arc(cx+dx,cy,r,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#b8c2bb";ctx.lineWidth=1.7*s;ctx.beginPath();ctx.arc(cx+dx,cy,r*.62,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle="#87948b";ctx.beginPath();ctx.arc(cx+dx,cy,2.4*s,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#e1e6df";ctx.lineWidth=.8*s;for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.beginPath();ctx.moveTo(cx+dx+Math.cos(a)*3*s,cy+Math.sin(a)*3*s);ctx.lineTo(cx+dx+Math.cos(a)*6*s,cy+Math.sin(a)*6*s);ctx.stroke();}
 }
 // Axle and machined chassis.
 const axle=ctx.createLinearGradient(0,railY-20*s,0,railY-7*s);axle.addColorStop(0,"#dbe1db");axle.addColorStop(.5,"#59675f");axle.addColorStop(1,"#303c35");
 ctx.fillStyle=axle;ctx.fillRect(cx-34*s,railY-20*s,68*s,5*s);
 const deck=ctx.createLinearGradient(0,top,0,top+bh);deck.addColorStop(0,"#f0f3ed");deck.addColorStop(.22,"#aeb9b0");deck.addColorStop(.55,"#78877d");deck.addColorStop(1,"#46544c");
 ctx.beginPath();ctx.roundRect(cx-bw/2,top,bw,bh,3*s);ctx.fillStyle=deck;ctx.fill();ctx.strokeStyle="#39473f";ctx.lineWidth=1.4*s;ctx.stroke();
 ctx.fillStyle="rgba(255,255,255,.72)";ctx.fillRect(cx-bw/2+5*s,top+2*s,bw-10*s,1.4*s);
 // End plates, bolts and a central towing eye — no unexplained object on the deck.
 for(const dx of [-bw/2+6*s,bw/2-6*s]){
  ctx.beginPath();ctx.arc(cx+dx,top+bh/2,2*s,0,Math.PI*2);ctx.fillStyle="#e4e9e3";ctx.fill();ctx.strokeStyle=themeColor('--scene-muted','#885d70');ctx.lineWidth=.7*s;ctx.stroke();
 }
 const hookX=cx+bw/2+4*s,hookY=top+bh/2;
 ctx.strokeStyle="#53635a";ctx.lineWidth=2.2*s;ctx.beginPath();ctx.moveTo(hookX-3*s,hookY);ctx.lineTo(hookX+5*s,hookY);ctx.stroke();
 ctx.restore();
 return {top,hookX,hookY};
}

function drawDynamicsBackdrop(w,h){
 // Clean open canvas: no decorative header, no fake metal frame, no extra bench.
 // The apparatus itself remains the visual focus; the experiment readouts sit above it.
 ctx.fillStyle=themeColor("--scene-bg","#fff7fa");ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.22;ctx.strokeStyle=themeColor("--scene-grid","#f0d7e1");ctx.lineWidth=1;
 const step=Math.max(24,Math.min(32,w*.045));
 for(let x=0;x<w;x+=step){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
 for(let y=0;y<h;y+=step){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
 ctx.restore();
}


let dynamics3D={renderer:null,scene:null,camera:null,group:null,model:null,spring:null,cart:null,body:null,water:null,rope:null,signature:''};
function dynMat(color,metalness=.35,roughness=.32,transparent=false,opacity=1){return new THREE.MeshStandardMaterial({color,metalness,roughness,transparent,opacity});}
function dynBox(g,x,y,z,sx,sy,sz,mat,bevel=0){const mesh=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;}
function dynCylinder(g,x,y,z,r1,r2,len,mat,segments=32,axis='y'){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,segments),mat);m.position.set(x,y,z);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
function dynLine(g,a,b,r,mat){const d=new THREE.Vector3().subVectors(b,a),mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),12),mat);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;g.add(mesh);return mesh;}
function dynSpring(g,x1,x2,y,z,mat){const pts=[],turns=13,steps=turns*18;for(let i=0;i<=steps;i++){const t=i/steps;pts.push(new THREE.Vector3(x1+(x2-x1)*t,y+Math.sin(t*turns*Math.PI*2)*.13,z+Math.cos(t*turns*Math.PI*2)*.13));}const curve=new THREE.CatmullRomCurve3(pts);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,steps,.035,8,false),mat);mesh.castShadow=true;g.add(mesh);return mesh;}
function setupDynamics3D(){
 if(!window.THREE)return;
 const sim=document.querySelector('.sim');if(!sim)return;
 let layer=document.getElementById('dynamics3DCanvas');
 if(!layer){layer=document.createElement('canvas');layer.id='dynamics3DCanvas';layer.setAttribute('aria-hidden','true');sim.insertBefore(layer,canvas);}
 sim.style.position='relative';
 layer.style.position='absolute';layer.style.left='0';layer.style.top=(sim.querySelector('.sim-head')?.offsetHeight||44)+'px';layer.style.width='100%';layer.style.height=canvas.clientHeight+'px';layer.style.zIndex='0';layer.style.pointerEvents='none';
 canvas.style.position='relative';canvas.style.zIndex='1';canvas.style.background='transparent';
 if(!dynamics3D.renderer){try{dynamics3D.renderer=new THREE.WebGLRenderer({canvas:layer,antialias:true,alpha:true});dynamics3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));dynamics3D.renderer.shadowMap.enabled=true;dynamics3D.renderer.shadowMap.type=THREE.PCFSoftShadowMap;dynamics3D.renderer.outputEncoding=THREE.sRGBEncoding;dynamics3D.renderer.toneMapping=THREE.ACESFilmicToneMapping;dynamics3D.renderer.toneMappingExposure=1.15;}catch(err){dynamics3D.renderer=null;return;}}
 const scene=new THREE.Scene();scene.background=new THREE.Color(themeColor('--scene-bg','#fff7fa'));scene.fog=new THREE.Fog(themeColor('--scene-bg','#fff7fa'),10,24);
 const camera=new THREE.PerspectiveCamera(34,1,.1,80);camera.position.set(0,5.5,10.8);camera.lookAt(0,1.15,0);
 scene.add(new THREE.HemisphereLight(0xeaf2ff,0x697267,2.1));
 const key=new THREE.DirectionalLight(0xfff2dc,3.5);key.position.set(-4,8,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=4;key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=8;key.shadow.camera.bottom=-8;scene.add(key);
 const fill=new THREE.DirectionalLight(0xdce7f7,1.35);fill.position.set(5,4,-5);scene.add(fill);
 const floorMat=dynMat(themeColor('--scene-soft','#fbe5ee'),.12,.78);const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);
 const group=new THREE.Group();scene.add(group);const themeAccentHex=parseInt(themeColor('--ui-accent','#d96f9b').replace('#',''),16);
 dynamics3D.scene=scene;dynamics3D.camera=camera;dynamics3D.group=group;dynamics3D.model=null;dynamics3D.signature='';
 const steel=dynMat('#9ba8a1',.88,.23),darkSteel=dynMat('#34323a',.82,.3),rubber=dynMat('#25242a',.05,.82),white=dynMat('#f5f3f6',.3,.28),red=dynMat(themeColor('--ui-accent-strong','#a94370'),.2,.35),brass=dynMat('#b58a4e',.78,.24),glass=new THREE.MeshStandardMaterial({color:'#b9e2e8',metalness:.04,roughness:.16,transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide}),waterMat=new THREE.MeshStandardMaterial({color:'#168fc8',metalness:.02,roughness:.22,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide});
 const floorLine=dynMat(themeColor('--scene-grid','#f0d7e1'),.1,.7);
 dynamics3D.materials={steel,darkSteel,rubber,white,red,brass,glass,waterMat,floorLine};
 const m=active;
 if(m==='spring'){
  // Vertical laboratory dynamometer: calibrated housing, visible spring, pointer and hanging load.
  dynBox(group,0,.12,0,3.8,.22,2.1,darkSteel);
  dynBox(group,0,3.82,0,1.35,.16,.95,steel);
  dynBox(group,0,2.30,-.04,1.02,2.75,.10,white);
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,2.5,48,1,true),glass);tube.position.set(0,2.28,.05);tube.castShadow=false;group.add(tube);dynamics3D.tube=tube;
  dynCylinder(group,0,3.48,0,.16,.16,.18,brass,32,'y');
  dynCylinder(group,0,1.08,0,.13,.13,.16,brass,32,'y');
  // Graduated Newton scale on the front of the instrument.
  for(let i=0;i<=10;i++){const y=3.35-i*.205;dynBox(group,.39,y,.43,i%2===0?.28:.15,.018,.025, i%2===0?darkSteel:steel);}
  for(let i=0;i<=5;i++){const y=3.34-i*.41;dynBox(group,.62,y,.43,.09,.025,.025,red);}
  const springPts=[];for(let i=0;i<=180;i++){const t=i/180;springPts.push(new THREE.Vector3(.0,3.34-t*1.12+Math.sin(t*13*Math.PI*2)*.07,Math.cos(t*13*Math.PI*2)*.07));}
  const springCurve=new THREE.CatmullRomCurve3(springPts);const springMesh=new THREE.Mesh(new THREE.TubeGeometry(springCurve,180,.026,8,false),steel);springMesh.castShadow=true;group.add(springMesh);dynamics3D.spring=springMesh;
  const pointer=dynBox(group,.18,2.05,.48,.46,.045,.035,red);dynamics3D.pointer=pointer;
  const mass=new THREE.Group();group.add(mass);dynamics3D.mass=mass;
  dynCylinder(mass,0,.0,0,.25,.25,.12,brass,40,'y');
  dynBox(mass,0,-.20,0,.42,.40,.42,brass);
  dynCylinder(mass,0,-.45,0,.045,.045,.12,darkSteel,24,'y');
  dynCylinder(mass,0,-.57,0,.10,.10,.045,brass,24,'z');
  for(let i=0;i<5;i++){const label=dynBox(group,-.64,3.34-i*.41,.43,.20,.018,.025,red);}
 }else if(m==='friction'||m==='newton'){
  for(let z of [-.42,.42]){dynBox(group,0,.36,z,7.2,.12,.13,steel);for(let x=-3.3;x<=3.3;x+=.42)dynBox(group,x,.25,z,.08,.14,.22,darkSteel);}
  for(let x=-3.2;x<=3.2;x+=.4)dynBox(group,x,.16,0,.035,.04,1.0,darkSteel);
  const cart=new THREE.Group();group.add(cart);dynamics3D.cart=cart;
  dynBox(cart,0,.82,0,1.55,.18,.92,steel);dynBox(cart,0,.99,0,1.28,.08,.76,white);
  if(m==='friction'){dynBox(cart,0,1.30,0,.88,.52,.68,brass);dynBox(cart,0,1.31,.35,.58,.29,.025,dynMat('#d9b477',.68,.27));for(let j=0;j<3;j++){dynCylinder(cart,0,1.59+j*.105,0,.25,.25,.085,darkSteel,32,'y');dynCylinder(cart,0,1.59+j*.105,.018,.17,.17,.088,brass,32,'y');}dynCylinder(cart,0,1.80,0,.09,.09,.16,steel,24,'y');dynBox(cart,-.62,1.08,0,.13,.10,.13,red);dynBox(cart,.62,1.08,0,.13,.10,.13,red);}
  if(m==='newton'){dynBox(cart,0,1.28,0,.88,.48,.68,brass);dynBox(cart,0,1.29,.35,.56,.27,.025,dynMat('#d9b477',.68,.27));dynBox(cart,-.62,1.1,0,.16,.12,.16,red);dynBox(cart,.62,1.1,0,.16,.12,.16,red);}
  for(const x of [-.52,.52])for(const z of [-.48,.48]){dynCylinder(cart,x,.55,z,.22,.22,.13,rubber,32,'z');dynCylinder(cart,x,.55,z+.075,.12,.12,.025,steel,24,'z');}
  dynBox(group,3.25,1.05,0,.32,.65,.45,darkSteel);
  dynBox(group,3.25,1.42,0,.42,.12,.52,steel);
  dynLine(group,new THREE.Vector3(.78,.93,0),new THREE.Vector3(3.05,1.1,0),.035,brass);
  if(m==='newton'){dynBox(group,-3.3,1.2,0,.22,1.6,.22,steel);dynBox(group,-3.3,2.1,0,.72,.28,.52,darkSteel);}
 }else if(m==='buoyancy'){
  dynBox(group,0,.12,0,4.7,.18,2.5,darkSteel);
  const tank=new THREE.Mesh(new THREE.BoxGeometry(3.4,3.25,1.8),glass);tank.position.set(0,1.8,0);tank.castShadow=false;group.add(tank);
  const water=new THREE.Mesh(new THREE.BoxGeometry(3.26,2.42,1.66),waterMat);water.position.set(0,1.38,0);group.add(water);dynamics3D.water=water;
  for(let i=0;i<13;i++)dynBox(group,1.78, .35+i*.22,.05,.22,.018,.025,white);
  dynamics3D.body=dynBox(group,0,1.5,.08,.82,.82,.72,brass);
  dynBox(group,0,1.5,.45,.52,.52,.025,dynMat('#e3c18b',.7,.25));
  const surface=new THREE.Mesh(new THREE.BoxGeometry(3.2,.025,1.6),dynMat('#168db5',.08,.16,true,.82));surface.position.set(0,2.605,0);group.add(surface);dynamics3D.waterSurface=surface;
  for(let i=0;i<5;i++){const ripple=new THREE.Mesh(new THREE.TorusGeometry(.22+i*.12,.012,6,48),dynMat('#b8edf4',.05,.18,true,.8));ripple.rotation.x=Math.PI/2;ripple.position.set(-1.05+i*.48,2.62,.02);group.add(ripple);}
 }else if(m==='incline'){
  dynBox(group,0,.08,0,6.2,.16,2.2,darkSteel);
  const ramp=new THREE.Group();ramp.position.set(-2.45,.24,0);group.add(ramp);dynamics3D.ramp=ramp;
  dynBox(ramp,2.4,.12,0,4.9,.2,1.55,steel);
  for(let i=0;i<16;i++)dynBox(ramp,.2+i*.28,.23,.79,.018,.025,.025,white);
  dynLine(group,new THREE.Vector3(1.7,.2,0),new THREE.Vector3(1.7,1.9,0),.09,darkSteel);
  dynCylinder(group,-2.45,.28,0,.22,.22,.22,brass,32,'z');
  dynamics3D.body=dynBox(ramp,2.4,.58,0,.9,.72,.82,brass);
  dynBox(ramp,2.4,.97,0,.62,.06,.65,white);
  }else if(m.startsWith('osc')){
  dynamics3D.oscBeads=[];dynamics3D.oscParticles=[];
  // Precision laboratory base shared by all oscillation experiments.
  dynBox(group,0,.12,0,6.8,.22,2.2,darkSteel);
  dynBox(group,0,.25,0,6.45,.08,1.85,steel);
  const scaleMat=dynMat('#35423c',.4,.5);
  for(let i=0;i<=24;i++)dynBox(group,-2.8+i*.233,.32,-.78,i%4===0?.12:.055,.018,.018,scaleMat);
  const addPendulum=(cx,width)=>{
   dynBox(group,cx,3.48,0,width,.15,.25,steel);
   dynBox(group,cx-width/2,1.82,0,.13,3.45,.2,darkSteel);
   dynBox(group,cx+width/2,1.82,0,.13,3.45,.2,darkSteel);
   dynCylinder(group,cx,3.38,.05,.12,.12,.2,brass,32,'z');
   const anchor=new THREE.Vector3(cx,3.30,.05);
   const bob=new THREE.Mesh(new THREE.SphereGeometry(.235,48,36),dynMat('#b58a4e',.84,.18));
   bob.castShadow=true;group.add(bob);
   const rope=dynLine(group,anchor,new THREE.Vector3(cx,1.8,.05),.024,darkSteel);
   return {anchor,bob,rope,length:1.5,cx};
  };
  const addSpring=(cx,width)=>{
   dynBox(group,cx-width/2,1.82,0,.13,3.35,.2,darkSteel);
   const topBeam=dynBox(group,cx,3.45,0,width,.15,.48,steel);
   dynBox(group,cx,.43,0,width+.18,.16,.82,darkSteel);
   dynBox(group,cx,.535,.43,width-.12,.035,.035,white);
   const mass=new THREE.Group();mass.position.set(cx,1.2,.43);group.add(mass);
   dynBox(mass,0,0,0,.76,.58,.72,brass);
   dynBox(mass,0,.12,.38,.42,.12,.035,dynMat('#e4d4ad',.55,.25));
   dynBox(mass,0,-.31,0,.22,.07,.24,darkSteel);
   return {mass,cx,eqY:1.2,coil:null,topBeam,topY:3.37};
  };
  if(m==='oscPend'){
   dynamics3D.oscPendulum=addPendulum(0,2.75);
  }else if(m==='oscSpring'){
   dynamics3D.oscVerticalSpring=addSpring(0,1.8);
  }else if(m==='oscHarm'||m==='oscDamped'){
   // Two equivalent oscillators side by side: a mathematical pendulum and a vertical spring oscillator.
   dynamics3D.oscPairedPendulum=addPendulum(-1.62,2.05);
   dynamics3D.oscPairedSpring=addSpring(1.62,1.75);
  }else if(m==='oscRes'){
   dynamics3D.oscVerticalSpring=addSpring(0,1.8);
   // External mechanical driver: motor housing and a moving vertical actuator linked to the spring support.
   dynBox(group,-1.55,1.35,0,.72,1.25,.78,darkSteel);
   dynCylinder(group,-1.55,2.02,.02,.28,.28,.18,red,40,'z');
   dynCylinder(group,-1.55,2.34,.02,.075,.075,.46,steel,24,'y');
   dynamics3D.resDriverRod=dynCylinder(group,-1.55,2.72,.02,.055,.055,.42,brass,24,'y');
   dynamics3D.resLink=dynLine(group,new THREE.Vector3(-1.55,2.95,.02),new THREE.Vector3(-.72,3.45,.02),.045,brass);
   dynamics3D.resDriverTop=dynBox(group,-1.55,2.95,.02,.34,.12,.34,red);
  }

 }else if(m==='impulse'){
  // Instrumented impulse-force rig: precision optical rail, low-friction trolley,
  // calibrated mass stack, load cell and a telescopic linear actuator.
  dynBox(group,0,.10,0,7.65,.20,1.52,darkSteel);
  dynBox(group,0,.22,0,7.48,.055,1.35,steel);
  for(const z of [-.43,.43]){
   dynBox(group,0,.34,z,7.32,.12,.14,darkSteel);
   dynBox(group,0,.405,z,7.30,.025,.10,white);
  }
  for(let x=-3.48;x<=3.48;x+=.16){
   const major=Math.abs(Math.round(x*10)%10)===0;
   dynBox(group,x,.305,.67,.018,major?.12:.055,.018,major?brass:darkSteel);
  }
  // Rear actuator frame and load-cell housing.
  dynBox(group,-3.18,1.02,0,.22,1.72,.92,darkSteel);
  dynBox(group,-3.18,1.93,0,.62,.16,1.08,steel);
  dynBox(group,-3.18,.19,0,.72,.18,1.10,darkSteel);
  dynCylinder(group,-3.02,1.08,0,.28,.28,.44,red,48,'x');
  dynCylinder(group,-2.72,1.08,0,.19,.19,.18,brass,40,'x');
  const actuatorRod=dynCylinder(group,-2.42,1.08,0,.075,.075,.62,steel,32,'x');
  dynamics3D.impulseActuatorRod=actuatorRod;
  const sensor=dynBox(group,-2.12,1.08,0,.25,.48,.56,white);
  dynBox(group,-2.12,1.34,.0,.20,.035,.42,red);
  // Trolley body with four detailed wheels, machined axles and bump stop.
  const cart=new THREE.Group();group.add(cart);dynamics3D.impulseCart=cart;
  dynBox(cart,0,.70,0,1.18,.18,.88,darkSteel);
  dynBox(cart,0,.82,0,1.10,.10,.82,steel);
  dynBox(cart,0,.88,.445,.82,.035,.025,brass);
  dynBox(cart,-.53,.73,0,.10,.24,.92,steel);
  dynBox(cart,.53,.73,0,.10,.24,.92,steel);
  for(const x of [-.40,.40])for(const z of [-.49,.49]){
   dynCylinder(cart,x,.49,z,.19,.19,.14,rubber,40,'z');
   dynCylinder(cart,x,.49,z+.078,.11,.11,.028,steel,32,'z');
   dynCylinder(cart,x,.49,z+.096,.055,.055,.03,brass,24,'z');
  }
  // Removable calibrated brass mass on the trolley.
  const mass=new THREE.Group();cart.add(mass);dynamics3D.impulseMass=mass;
  dynBox(mass,0,1.05,0,.62,.28,.60,brass);
  dynBox(mass,0,1.215,0,.54,.055,.52,white);
  dynBox(mass,0,1.27,.315,.28,.035,.025,red);
  // Load-cell cable and a compact digital force display on the gantry.
  dynBox(group,-2.65,2.42,-.22,.92,.62,.16,darkSteel);
  dynBox(group,-2.65,2.42,-.125,.76,.43,.045,white);
  dynBox(group,-2.65,2.42,-.092,.54,.16,.018,dynMat('#263c34',.25,.25));
  dynBox(group,-2.65,2.08,-.22,.74,.08,.28,steel);
  // Soft end stops keep the trolley visually within the measured rail.
  dynBox(group,-3.72,.62,0,.14,.56,1.28,red);
  dynBox(group,3.72,.62,0,.14,.56,1.28,red);
 }else if(m==='collision'){
  // Precision low-friction track with calibrated rails, sleepers and two instrumented carts.
  dynBox(group,0,.10,0,7.65,.18,1.48,darkSteel);
  for(let x=-3.55;x<=3.55;x+=.32)dynBox(group,x,.22,0,.075,.12,1.18,darkSteel);
  for(const z of [-.43,.43]){
   dynBox(group,0,.34,z,7.45,.12,.15,steel);
   dynBox(group,0,.405,z,.10,.025,.17,white);
  }
  // Fine distance scale along the front edge of the rail.
  for(let x=-3.35;x<=3.35;x+=.16)dynBox(group,x,.315,.68,.018,x%0.64===0?.12:.055,.018,x%0.64===0?brass:steel);
  const makeCart=(accent,front)=>{
   const cart=new THREE.Group();group.add(cart);
   dynBox(cart,0,.68,0,1.22,.16,.82,darkSteel);
   dynBox(cart,0,.785,0,1.12,.08,.76,steel);
   dynBox(cart,0,.835,.405,.88,.045,.025,accent);
   dynBox(cart,-.53,.72,0,.10,.24,.86,steel);
   dynBox(cart,.53,.72,0,.10,.24,.86,steel);
   // Contact bumper and a short spring-damper assembly at the leading end.
   dynBox(cart,front*.66,.70,0,.12,.28,.66,accent);
   dynCylinder(cart,front*.73,.70,0,.13,.13,.16,rubber,32,'x');
   dynCylinder(cart,front*.82,.70,0,.085,.085,.10,steel,32,'x');
   for(const x of [-.42,.42])for(const z of [-.47,.47]){
    dynCylinder(cart,x,.49,z,.19,.19,.14,rubber,40,'z');
    dynCylinder(cart,x,.49,z+.082,.105,.105,.025,steel,32,'z');
    dynCylinder(cart,x,.49,z+.098,.052,.052,.028,brass,24,'z');
   }
   const mass=new THREE.Group();cart.add(mass);
   dynCylinder(mass,0,.94,0,.26,.26,.16,brass,48,'y');
   dynCylinder(mass,0,1.105,0,.22,.22,.16,steel,48,'y');
   dynCylinder(mass,0,1.27,0,.17,.17,.16,brass,48,'y');
   dynBox(mass,0,1.37,.19,.18,.035,.025,white);
   return {cart,mass};
  };
  const c1=makeCart(dynMat(themeColor('--ui-accent-strong','#a94370'),.42,.25),1),c2=makeCart(red,-1);
  dynamics3D.collisionCart1=c1.cart;dynamics3D.collisionCart2=c2.cart;
  dynamics3D.collisionMass1=c1.mass;dynamics3D.collisionMass2=c2.mass;
  dynBox(group,-3.72,.60,0,.13,.55,1.22,darkSteel);
  dynBox(group,3.72,.60,0,.13,.55,1.22,darkSteel);
 }else if(m==='staticsForces'){
  // Symmetric laboratory suspension rig: rigid gantry, cable eyelets and a calibrated hanging load.
  // Tension experiment: one rigid portal frame, with two sliding cable carriages.
  dynBox(group,0,.13,0,6.35,.20,1.42,darkSteel);
  dynBox(group,0,.28,0,6.12,.10,1.20,steel);
  for(const x of [-2.95,2.95]){
   dynBox(group,x,1.78,-.05,.20,3.02,.26,darkSteel);
   dynBox(group,x,3.30,-.05,.48,.18,.55,steel);
   dynBox(group,x,3.39,.24,.34,.035,.035,white);
   for(let y=.48;y<3.12;y+=.38)dynBox(group,x,y,.12,.24,.025,.30,steel);
   for(const z of [-.22,.22])dynCylinder(group,x,3.18,z,.055,.055,.10,brass,24,'y');
  }
  dynBox(group,0,3.27,0,5.95,.22,.52,darkSteel);
  dynBox(group,0,3.40,.29,5.82,.045,.045,brass);
  for(let x=-2.75;x<=2.75;x+=.22)dynBox(group,x,3.43,.30,.018,.075,.018,white);
  dynamics3D.staticsAnchorLeft=new THREE.Group();group.add(dynamics3D.staticsAnchorLeft);
  dynamics3D.staticsAnchorRight=new THREE.Group();group.add(dynamics3D.staticsAnchorRight);
  for(const anchor of [dynamics3D.staticsAnchorLeft,dynamics3D.staticsAnchorRight]){
   dynBox(anchor,0,0,0,.42,.14,.38,brass);
   dynCylinder(anchor,0,-.12,.08,.065,.065,.22,steel,28,'z');
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.105,.026,10,28),brass);ring.position.set(0,-.23,.08);ring.rotation.x=Math.PI/2;anchor.add(ring);
  }
  dynamics3D.staticsNode=new THREE.Mesh(new THREE.SphereGeometry(.17,40,32),brass);
  dynamics3D.staticsNode.castShadow=true;group.add(dynamics3D.staticsNode);
  dynamics3D.staticsTensionLeft=new THREE.ArrowHelper(new THREE.Vector3(-1,1,0).normalize(),new THREE.Vector3(),1,themeAccentHex,.20,.12);group.add(dynamics3D.staticsTensionLeft);
  dynamics3D.staticsTensionRight=new THREE.ArrowHelper(new THREE.Vector3(1,1,0).normalize(),new THREE.Vector3(),1,themeAccentHex,.20,.12);group.add(dynamics3D.staticsTensionRight);
  dynamics3D.staticsWeightArrow=new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(),1,0xe08a32,.20,.12);group.add(dynamics3D.staticsWeightArrow);
  const load=new THREE.Group();group.add(load);dynamics3D.staticsLoad=load;
  dynLine(load,new THREE.Vector3(0,0,0),new THREE.Vector3(0,-.38,0),.035,darkSteel);
  dynCylinder(load,0,-.62,0,.29,.29,.40,brass,48,'y');
  dynCylinder(load,0,-.85,0,.23,.23,.08,steel,40,'y');
  dynCylinder(load,0,-1.02,0,.13,.13,.12,darkSteel,32,'y');
  dynamics3D.staticsRopeLeft=null;dynamics3D.staticsRopeRight=null;
 }else if(m==='staticsLever'){
  // Both lever classes share one calibrated beam; selector changes fulcrum and force application points.
  dynBox(group,0,.13,0,6.2,.20,1.38,darkSteel);dynBox(group,0,.25,0,5.95,.06,1.15,steel);
  const beam=new THREE.Group();group.add(beam);dynamics3D.staticsLeverBeam=beam;
  dynBox(beam,0,0,0,4.92,.17,.48,steel);dynBox(beam,0,.015,.25,4.82,.035,.025,brass);
  for(let x=-2.35;x<=2.35;x+=.10)dynBox(beam,x,.105,.265,.018,Math.abs(Math.round(x*10))%5===0?.13:.055,.018,Math.abs(Math.round(x*10))%5===0?brass:white);
  const fulcrum=new THREE.Group();group.add(fulcrum);dynamics3D.leverFulcrum=fulcrum;
  dynBox(fulcrum,0,.62,0,.92,.16,.86,darkSteel);const wedge=new THREE.Mesh(new THREE.ConeGeometry(.48,.88,4),dynMat('#78877f',.9,.2));wedge.position.set(0,1.13,0);wedge.rotation.z=Math.PI;wedge.rotation.y=Math.PI/4;wedge.castShadow=true;fulcrum.add(wedge);
  dynCylinder(fulcrum,0,1.60,0,.14,.14,.92,brass,48,'z');dynCylinder(fulcrum,0,1.60,.50,.23,.23,.07,steel,40,'z');
  const makePan=()=>{const o=new THREE.Group();group.add(o);dynLine(o,new THREE.Vector3(0,0,0),new THREE.Vector3(0,-.28,0),.035,darkSteel);dynBox(o,0,-.36,0,.74,.12,.62,steel);dynBox(o,0,-.45,0,.64,.035,.54,brass);for(let n=0;n<3;n++)dynCylinder(o,0,-.58-n*.13,0,.25,.25,.11,brass,40,'y');dynCylinder(o,0,-.79,0,.13,.13,.06,red,32,'y');return o;};
  dynamics3D.leverLoad=makePan();if(leverType==='first')dynamics3D.leverEffort=makePan();else{dynamics3D.leverEffort=new THREE.Group();group.add(dynamics3D.leverEffort);dynCylinder(dynamics3D.leverEffort,0,.16,0,.07,.07,.36,darkSteel,32,'y');dynCylinder(dynamics3D.leverEffort,0,.36,0,.23,.23,.12,red,40,'y');dynCylinder(dynamics3D.leverEffort,0,.50,0,.10,.10,.18,steel,32,'y');}
  dynamics3D.staticsLeverWeightArrow=new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(),.9,0xd18b38,.20,.12);group.add(dynamics3D.staticsLeverWeightArrow);
  dynamics3D.staticsLeverEffortArrow=new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(),.9,0xc95d50,.20,.12);group.add(dynamics3D.staticsLeverEffortArrow);
 }else if(m==='staticsBeam'){
  // Simply supported laboratory beam with two roller supports and a movable test load.
  dynBox(group,0,.13,0,6.35,.20,1.42,darkSteel);
  dynBox(group,0,.25,0,6.08,.06,1.18,steel);
  for(const x of [-2.45,2.45]){
   dynBox(group,x,.70,0,.18,.88,.62,darkSteel);
   dynBox(group,x,1.12,0,.62,.10,.88,steel);
   // Roller bearings directly touch the underside of the beam.
   dynCylinder(group,x,1.245,0,.17,.17,.82,brass,48,'z');
   dynCylinder(group,x,1.245,.43,.105,.105,.045,darkSteel,32,'z');
   dynBox(group,x,1.34,.48,.42,.025,.025,white);
  }
  // Continuous beam with a front fascia and measurement graduations.
  dynBox(group,0,1.48,0,5.35,.18,.62,steel);
  dynBox(group,0,1.57,.325,5.28,.035,.025,brass);
  for(let x=-2.5;x<=2.5;x+=.125)dynBox(group,x,1.60,.35,.018,x%0.5===0?.10:.045,.018,x%0.5===0?brass:darkSteel);
  dynamics3D.beamWeightArrow=new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,2,0),1,0xd18b38,.20,.12);group.add(dynamics3D.beamWeightArrow);
  dynamics3D.beamLoadArrow=new THREE.ArrowHelper(new THREE.Vector3(0,-1,0),new THREE.Vector3(),1,0xe08a32,.20,.12);group.add(dynamics3D.beamLoadArrow);
  dynamics3D.beamReactionA=new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(),1,themeAccentHex,.20,.12);group.add(dynamics3D.beamReactionA);
  dynamics3D.beamReactionB=new THREE.ArrowHelper(new THREE.Vector3(0,1,0),new THREE.Vector3(),1,themeAccentHex,.20,.12);group.add(dynamics3D.beamReactionB);
  dynamics3D.wheelbarrowLoad=new THREE.Group();group.add(dynamics3D.wheelbarrowLoad);
  dynBox(dynamics3D.wheelbarrowLoad,0,.28,0,.66,.54,.68,brass);
  dynBox(dynamics3D.wheelbarrowLoad,0,.57,0,.54,.08,.56,white);
  dynBox(dynamics3D.wheelbarrowLoad,0,.615,.29,.30,.035,.025,red);
  dynCylinder(dynamics3D.wheelbarrowLoad,0,.68,0,.085,.085,.16,darkSteel,36,'y');
  dynCylinder(dynamics3D.wheelbarrowLoad,0,.77,0,.19,.19,.12,brass,40,'y');
 }else if(m==='energy'||m==='energyPend'||m==='energyFall'){
  // Three-dimensional energy laboratory: machined steel rig, calibrated scale and solid brass test sphere.
  dynBox(group,0,.12,0,7.1,.22,2.0,darkSteel);
  dynBox(group,0,.25,0,6.85,.06,1.72,steel);
  for(let x=-3.1;x<=3.1;x+=.25)dynBox(group,x,.30,-.72,.018,x%1===0?.12:.055,.018,x%1===0?brass:darkSteel);
  if(m==='energy'){
   const ramp=new THREE.Group();ramp.position.set(-2.55,2.48,0);ramp.rotation.z=-.42;group.add(ramp);dynamics3D.energyRamp=ramp;
   dynBox(ramp,2.45,.12,0,4.9,.22,1.28,steel);
   dynBox(ramp,2.45,.25,.68,4.9,.035,.035,brass);
   for(let x=.25;x<4.8;x+=.22)dynBox(ramp,x,.27,.70,.018,.045,.018,white);
   for(let x=0;x<5;x+=.5)dynBox(ramp,x,.02,-.48,.08,.28,.08,darkSteel);
   dynamics3D.energyBall=new THREE.Mesh(new THREE.SphereGeometry(.30,48,36),brass);dynamics3D.energyBall.castShadow=true;group.add(dynamics3D.energyBall);
   const start=new THREE.Mesh(new THREE.SphereGeometry(.34,32,24),red);start.position.set(-2.5,2.8,0);group.add(start);
  }else if(m==='energyPend'){
   dynBox(group,0,3.55,0,3.4,.20,.42,darkSteel);
   dynBox(group,0,3.68,0,3.1,.07,.5,brass);
   for(const x of [-1.25,1.25])dynBox(group,x,1.9,0,.14,3.2,.18,steel);
   dynCylinder(group,0,3.47,.05,.13,.13,.22,brass,32,'z');
   dynamics3D.energyPendulumAnchor=new THREE.Vector3(0,3.42,.08);
   dynamics3D.energyPendulumBob=new THREE.Mesh(new THREE.SphereGeometry(.32,48,36),brass);dynamics3D.energyPendulumBob.castShadow=true;group.add(dynamics3D.energyPendulumBob);
   dynamics3D.energyPendulumRope=null;
   dynBox(group,0,.18,0,3.6,.18,1.2,darkSteel);
  }else{
   dynBox(group,-1.45,2.05,0,.18,3.7,.22,darkSteel);
   dynBox(group,-1.45,3.9,0,1.0,.18,.5,steel);
   dynBox(group,-1.45,.28,0,.95,.18,.85,darkSteel);
   for(let y=.55;y<=3.65;y+=.25)dynBox(group,-1.32,y,.14,.12,.018,.02,brass);
   dynBox(group,1.45,.28,0,.95,.18,.85,darkSteel);
   dynBox(group,1.45,3.85,0,.9,.16,.5,steel);
   dynamics3D.energyFallBall=new THREE.Mesh(new THREE.SphereGeometry(.30,48,36),brass);dynamics3D.energyFallBall.castShadow=true;group.add(dynamics3D.energyFallBall);
   dynBox(group,1.45,.42,0,.7,.08,.7,darkSteel);
  }
 } dynamics3D.model=m;
}
function renderDynamics3D(){
 if(!window.THREE)return;
 if(!dynamics3D.renderer||dynamics3D.model!==active)setupDynamics3D();
 const layer=document.getElementById('dynamics3DCanvas');
 if(layer){layer.style.visibility='visible';layer.style.height=canvas.clientHeight+'px';layer.style.top=(document.querySelector('.sim-head')?.offsetHeight||44)+'px';}
 canvas.style.background='transparent';
 const d=dynamics3D;if(!d.renderer||!d.scene)return;
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 d.renderer.setSize(r.width,r.height,false);d.camera.aspect=r.width/r.height;d.camera.updateProjectionMatrix();
 const v=values;
 if(active==='spring'&&d.spring&&d.mass){
  const extension=Math.max(0,Math.min(1.0,Math.abs(Number(v.dx)||0)));
  const stretch=.42+extension*.72;
  const top=3.34,bottom=top-stretch,turns=13,steps=208,pts=[];
  for(let i=0;i<=steps;i++){const t=i/steps;pts.push(new THREE.Vector3(Math.sin(t*turns*Math.PI*2)*.075,top-(top-bottom)*t,Math.cos(t*turns*Math.PI*2)*.075));}
  const curve=new THREE.CatmullRomCurve3(pts),old=d.spring;
  d.group.remove(old);old.geometry.dispose();d.spring=new THREE.Mesh(new THREE.TubeGeometry(curve,steps,.026,8,false),d.materials.steel);d.spring.castShadow=true;d.group.add(d.spring);
  d.mass.position.set(0,bottom-.03,.02);
  if(d.pointer)d.pointer.position.y=(top+bottom)*.5;
 }
 if((active==='friction'||active==='newton')&&d.cart){const pos=active==='friction'?Math.max(-2.1,Math.min(2.1,frictionPos*.025)):Math.max(-2.1,Math.min(2.1,newtonPos*.025));d.cart.position.x=pos;d.cart.position.y=active==='newton'?0:0;}
 if(active==='buoyancy'&&d.body){const V=v.vol,rb=v.rbody,rho=v.rho,sub=Math.min(1,rb/rho),size=Math.max(.48,Math.min(1.15,.82*Math.cbrt(V/.008)));d.body.scale.set(size,size,size);d.body.position.y=rb<=rho?2.59-size*sub*.5:.175+size*.5;d.water.scale.y=Math.max(.92,Math.min(1.08,1+(V-.008)*2));if(d.waterSurface){d.waterSurface.position.y=2.59;d.waterSurface.scale.y=d.water.scale.y;}}
 if(active==='incline'&&d.ramp&&d.body){const a=v.incl*Math.PI/180;d.ramp.rotation.z=a;d.body.position.set(2.4,.58,0);d.body.rotation.z=0;}

 if(active==='impulse'&&d.impulseCart){
  const mass=Math.max(.5,Number(v.mi)||.5),force=Math.max(0,Number(v.Fi)||0),duration=Math.max(.1,Number(v.ti)||.1),v0=Number(v.v0i)||0;
  const t=elapsed,activeTime=Math.min(t,duration),a=force/mass;
  const displacement=t<=duration?v0*t+.5*a*t*t:v0*duration+.5*a*duration*duration+(v0+a*duration)*(t-duration);
  const x=Math.max(-2.48,Math.min(2.62,-1.62+displacement*.30));
  d.impulseCart.position.set(x,0,0);
  d.impulseMass.scale.setScalar(Math.max(.78,Math.min(1.38,Math.cbrt(mass/2))));
  // Telescopic pusher remains aligned to the cart only while force is applied.
  if(d.impulseActuatorRod){
   const rodStart=-2.72,rodEnd=x-.61,mid=(rodStart+rodEnd)*.5,len=Math.max(.12,rodEnd-rodStart);
   d.impulseActuatorRod.position.x=mid;
   d.impulseActuatorRod.scale.y=len/.62;
  }
 }
 if(active==='collision'&&d.collisionCart1&&d.collisionCart2){
  const [v1f,v2f]=calcCollision(),v1=Number(v.v1),v2=Number(v.v2),gap=3.96,approach=v1>v2;
  const rate=gap*8/Math.max(20,canvas.clientWidth*.46-44),tc=approach?gap/(rate*(v1-v2)):Infinity,t=elapsed;
  let x1=-2.55+rate*v1*t,x2=2.55+rate*v2*t;
  if(approach&&t>=tc){
   const xc=-2.55+rate*v1*tc,after=t-tc;
   x1=xc+rate*v1f*after;x2=xc+1.14+rate*v2f*after;
  }
  d.collisionCart1.position.x=Math.max(-3.15,Math.min(3.15,x1));
  d.collisionCart2.position.x=Math.max(-3.15,Math.min(3.15,x2));
  const s1=Math.max(.78,Math.min(1.38,Math.sqrt(v.m1/2))),s2=Math.max(.78,Math.min(1.38,Math.sqrt(v.m2/3)));
  d.collisionMass1.scale.setScalar(s1);d.collisionMass2.scale.setScalar(s2);
 }
 if(active==='staticsForces'&&d.staticsNode&&d.staticsLoad){
  const g=10,m=v.mS,alpha=v.aS*Math.PI/180,beta=v.bS*Math.PI/180,den=Math.sin(alpha+beta);
  const T1=m*g*Math.cos(beta)/den,T2=m*g*Math.cos(alpha)/den;
  const rise=.86,a=alpha,b=beta,runL=rise/Math.tan(a),runR=rise/Math.tan(b),nodeX=(runL-runR)/2,nodeY=2.02,topY=nodeY+rise;
  d.staticsNode.position.set(nodeX,nodeY,.28);d.staticsLoad.position.set(nodeX,nodeY-.08,.28);
  const loadScale=Math.max(.82,Math.min(1.38,Math.sqrt(v.mS/5)));d.staticsLoad.scale.setScalar(loadScale);
  const replaceRope=(key,start,end)=>{
   if(d[key]){d.group.remove(d[key]);d[key].geometry.dispose();}
   d[key]=dynLine(d.group,new THREE.Vector3(start[0],start[1],start[2]),new THREE.Vector3(end[0],end[1],end[2]),.035,d.materials.brass);
  };
  const leftAnchorX=nodeX-runL,rightAnchorX=nodeX+runR;
  if(d.staticsAnchorLeft)d.staticsAnchorLeft.position.set(leftAnchorX,topY+.23,.28);
  if(d.staticsAnchorRight)d.staticsAnchorRight.position.set(rightAnchorX,topY+.23,.28);
  replaceRope('staticsRopeLeft',[leftAnchorX,topY,.28],[nodeX,nodeY,.28]);
  replaceRope('staticsRopeRight',[rightAnchorX,topY,.28],[nodeX,nodeY,.28]);
  const node=new THREE.Vector3(nodeX,nodeY,.62);
  const setArrow=(arrow,dir,len)=>{if(arrow){arrow.position.copy(node);arrow.setDirection(dir.clone().normalize());arrow.setLength(Math.max(.42,len),.22,.13);}};
  setArrow(d.staticsTensionLeft,new THREE.Vector3(-Math.cos(a),Math.sin(a),0),Math.min(1.35,.55+T1/100));
  setArrow(d.staticsTensionRight,new THREE.Vector3(Math.cos(b),Math.sin(b),0),Math.min(1.35,.55+T2/100));
  setArrow(d.staticsWeightArrow,new THREE.Vector3(0,-1,0),Math.min(1.5,.55+m*.045));
  d.staticsLoad.rotation.set(0,0,0);
 }
 if(active==='staticsLever'&&d.leverLoad&&d.leverEffort){
  const first=leverType==='first',l1=v.aL,l2=v.bL,loadMass=v.mL,secondMass=loadMass*l1/l2;
  const fulcrumX=first?0:-2.36,loadX=first?-Math.max(.45,Math.min(2.15,l1/1.5*2.15)):-2.36+Math.max(.45,Math.min(1.85,l1/1.5*2.35)),effortX=first?Math.max(.45,Math.min(2.15,l2/1.5*2.15)):-2.36+Math.max(2.05,Math.min(4.55,l2/1.5*4.55));
  d.staticsLeverBeam.position.set(0,1.73,0);d.leverFulcrum.position.set(fulcrumX,0,0);d.leverLoad.position.set(loadX,1.73,.05);d.leverEffort.position.set(effortX,1.73,.05);
  d.leverLoad.scale.setScalar(Math.max(.78,Math.min(1.3,Math.sqrt(loadMass/5))));d.leverEffort.scale.setScalar(Math.max(.72,Math.min(1.3,Math.sqrt((first?secondMass:loadMass*l1/l2)/5))));
  const arrow1=d.staticsLeverWeightArrow,arrow2=d.staticsLeverEffortArrow;
  if(arrow1){arrow1.position.set(loadX,1.70,.52);arrow1.setDirection(new THREE.Vector3(0,-1,0));arrow1.setLength(Math.min(1.5,.65+loadMass*.035),.22,.13);}
  if(arrow2){arrow2.position.set(effortX,1.70,.52);arrow2.setDirection(new THREE.Vector3(0,first?-1:1,0));arrow2.setLength(Math.min(1.5,.65+(first?secondMass:loadMass*l1/l2)*.035),.22,.13);}
 }

 if(active==='energy'&&d.energyBall){
  const g=10,L=12,h0=Math.min(v.h,L*.95),a=g*h0/L,tDown=Math.sqrt(2*L/a),t=elapsed%(tDown+1.15),dist=Math.min(L,.5*a*Math.min(t,tDown)**2),q=dist/L;
  const x=-2.5+4.9*q,y=2.85-2.25*q;
  d.energyBall.position.set(x,y,.05);d.energyBall.scale.setScalar(Math.max(.82,Math.min(1.3,Math.sqrt(v.m))));
 }
 if(active==='energyPend'&&d.energyPendulumBob){
  const Lp=12,theta0=Math.acos(Math.max(-1,Math.min(1,1-v.h/Lp))),correction=1+theta0**2/16+11*theta0**4/3072+173*theta0**6/737280,T=2*Math.PI*Math.sqrt(Lp/10)*correction,angle=theta0*Math.cos(2*Math.PI*(elapsed%T)/T),len=2.35;
  const p=new THREE.Vector3(Math.sin(angle)*len,3.42-Math.cos(angle)*len,.08);
  d.energyPendulumBob.position.copy(p);d.energyPendulumBob.scale.setScalar(Math.max(.82,Math.min(1.3,Math.sqrt(v.m))));
  if(d.energyPendulumRope){d.group.remove(d.energyPendulumRope);d.energyPendulumRope.geometry.dispose();}
  d.energyPendulumRope=dynLine(d.group,d.energyPendulumAnchor,p,.035,d.materials.darkSteel);
 }
 if(active==='energyFall'&&d.energyFallBall){
  const tFall=Math.sqrt(2*v.h/10),t=elapsed%(tFall+1),drop=Math.min(v.h,5*t*t),q=drop/v.h;
  d.energyFallBall.position.set(1.45,3.55-2.8*q,.08);d.energyFallBall.scale.setScalar(Math.max(.82,Math.min(1.3,Math.sqrt(v.m))));
 }
 if(active==='staticsBeam'&&d.wheelbarrowLoad){
  const fraction=Math.max(.1,Math.min(.9,v.xP)),loadX=-2.45+4.9*fraction;
  d.wheelbarrowLoad.position.set(loadX,1.60,.02);
  d.wheelbarrowLoad.scale.setScalar(Math.max(.78,Math.min(1.35,Math.sqrt(v.mP/6))));
  const RA=10*(v.mB/2+v.mP*(1-fraction)),RB=10*(v.mB/2+v.mP*fraction);
  const setA=(arrow,x,y,dir,len)=>{if(arrow){arrow.position.set(x,y,.58);arrow.setDirection(new THREE.Vector3(0,dir,0));arrow.setLength(Math.max(.42,len),.20,.12);}};
  setA(d.beamWeightArrow,0,1.76,-1,Math.min(1.35,.55+v.mB*.018));
  setA(d.beamLoadArrow,loadX,1.76,-1,Math.min(1.35,.55+v.mP*.045));
  setA(d.beamReactionA,-2.45,1.28,1,Math.min(1.35,.55+RA*.025));
  setA(d.beamReactionB,2.45,1.28,1,Math.min(1.35,.55+RB*.025));
 }

 d.renderer.render(d.scene,d.camera);
}
function drawDynamics(type,w,h){
 ctx.clearRect(0,0,w,h);renderDynamics3D();
 const tx=(v,x,y,z=13,c=themeColor('--scene-ink','#54283b'),b=false)=>text(v,x,y,z,c,b);
 if(type==='spring'){const F=-values.k*values.dx;const len=Math.min(72,Math.abs(F)*.85);drawArrow(w*.69,h*.49,len,0,'#c95149',0,Math.sign(F)||1);tx('Fупр = '+F.toFixed(1)+' Н',w*.07,h*.24,14,'#a9433d',true);tx('Динамометр · шкала в ньютонах',w*.07,h*.29,13,themeColor('--scene-ink','#54283b'),true);}
 if(type==='friction'){const m=values.mf,fr=values.mu*m*10,F=values.pull,actual=F<=fr?F:fr;const y=h*.64,x=w*.47,scale=Math.min(3.2,w*.23/Math.max(F,fr,1));drawArrow(x,y,F*scale,0,'#d65d50',1,0);drawArrow(x,y+24,actual*scale,0,'#d28b38',-1,0);tx('F тяги = '+F.toFixed(1)+' Н',w*.08,h*.79,13,'#b34c43',true);tx('F трения = '+actual.toFixed(1)+' Н',w*.08,h*.85,13,'#aa762e',true);}
 if(type==='buoyancy'){const V=values.vol,rho=values.rho,rb=values.rbody,sub=Math.min(1,rb/rho),m=rb*V,fa=rho*10*V*sub,P=m*10,x=w*.49,y=h*.5,scale=Math.min(3.5,w*.22/Math.max(fa,P,1));drawArrow(x,y,fa*scale,0,'#e66c58',0,-1);drawArrow(x+18,y,P*scale,0,'#d18b38',0,1);tx('FА = '+fa.toFixed(2)+' Н',w*.08,h*.79,13,'#b94d42',true);tx('P = '+P.toFixed(2)+' Н',w*.08,h*.85,13,'#a8752e',true);}
 if(type==='incline'){const a=values.incl*Math.PI/180,m=values.mi,mg=m*10,N=mg*Math.cos(a),parallel=mg*Math.sin(a),x=w*.51,y=h*.54,scale=Math.min(3,w*.22/Math.max(mg,1));drawArrow(x,y,mg*scale,0,'#d18b38',0,1);drawArrow(x,y,N*scale,0,'#e46d58',-Math.sin(a),-Math.cos(a));drawArrow(x,y,parallel*scale,0,'#9a668e',-Math.cos(a),Math.sin(a));tx('α = '+values.incl+'°',w*.08,h*.79,13,themeColor('--ui-accent-strong','#a94370'),true);tx('N = '+N.toFixed(1)+' Н · mg sin α = '+parallel.toFixed(1)+' Н',w*.08,h*.85,13,themeColor('--scene-ink','#54283b'),true);}
 if(type==='newton'){const net=values.f1+values.f2+values.f5-values.f3-values.fres-values.f6,m=values.massN,a=net/m,cartOffset=Math.max(-2.1,Math.min(2.1,newtonPos*.025)),x=w*.5+cartOffset*w*.095,y=h*.48,scale=Math.min(2.4,w*.16/Math.max(Math.abs(net),1));const fs=[[values.f1,'F₁','#e46d58',1],[values.f2,'F₂',themeColor('--ui-accent-strong','#a94370'),1],[values.f5,'F₅','#4e91a0',1],[values.f3,'F₃','#d18b38',-1],[values.fres,'F₄','#9a668e',-1],[values.f6,'F₆','#65736b',-1]];fs.forEach((f,i)=>{if(f[0]>0)drawArrow(x,y-42+i*16,Math.min(w*.17,f[0]*scale),0,f[2],f[3],0);});tx('ΣFₓ = '+net.toFixed(1)+' Н',w*.08,h*.79,13,themeColor('--scene-ink','#54283b'),true);tx('a = '+a.toFixed(2)+' м/с²',w*.08,h*.85,13,themeColor('--scene-ink','#54283b'),true);}
}

function drawStatics(w,h){
 ctx.clearRect(0,0,w,h);
 renderDynamics3D();
 const g=10;
 if(active==='staticsForces'){
  const m=values.mS,alpha=values.aS*Math.PI/180,beta=values.bS*Math.PI/180,den=Math.sin(alpha+beta),T1=m*g*Math.cos(beta)/den,T2=m*g*Math.cos(alpha)/den;
  text('T₁ = '+T1.toFixed(1)+' Н',w*.07,h*.67,12,themeColor('--ui-accent','#d96f9b'),true);
  text('T₂ = '+T2.toFixed(1)+' Н',w*.07,h*.71,12,themeColor('--ui-accent-strong','#a94370'),true);
  text('mg = '+(m*g).toFixed(1)+' Н',w*.07,h*.75,12,'#b77a28',true);
  text('Узел неподвижен · ΣFₓ = 0 · ΣFᵧ = 0',w*.07,h*.84,12,themeColor('--scene-ink','#54283b'),true);
  return;
 }
 if(active==='staticsLever'){
  const m=values.mL,l1=values.aL,l2=values.bL,P1=m*g,P2=P1*l1/l2;
  if(leverType==='first'){text('P₁ = '+P1.toFixed(1)+' Н ↓ · P₂ = '+P2.toFixed(1)+' Н ↓',w*.07,h*.67,12,'#b77a28',true);text('l₁ = '+l1.toFixed(2)+' м · l₂ = '+l2.toFixed(2)+' м',w*.07,h*.71,12,themeColor('--scene-ink','#54283b'),true);text('Опора между грузами · моменты противоположны',w*.07,h*.75,11,themeColor('--scene-ink','#54283b'),true);text('P₁·l₁ = P₂·l₂ · ΣM = 0',w*.07,h*.84,11,themeColor('--scene-ink','#54283b'),true);}
  else{text('P = mg = '+P1.toFixed(1)+' Н ↓ · F = '+(P1*l1/l2).toFixed(1)+' Н ↑',w*.07,h*.67,12,'#b77a28',true);text('l₁ = '+l1.toFixed(2)+' м · l₂ = '+l2.toFixed(2)+' м',w*.07,h*.71,12,themeColor('--scene-ink','#54283b'),true);text('Опора на краю · груз между опорой и усилием',w*.07,h*.75,11,themeColor('--scene-ink','#54283b'),true);text('P·l₁ = F·l₂ · ΣM = 0',w*.07,h*.84,11,themeColor('--scene-ink','#54283b'),true);}return;
 }
 const mB=values.mB,mP=values.mP,pos=values.xP,RA=g*(mB/2+mP*(1-pos)),RB=g*(mB/2+mP*pos);
 text('Pб = '+(mB*g).toFixed(1)+' Н',w*.07,h*.67,12,'#b77a28',true);
 text('Pг = '+(mP*g).toFixed(1)+' Н',w*.07,h*.71,12,themeColor('--ui-accent-strong','#a94370'),true);
 text('Rₐ = '+RA.toFixed(1)+' Н · Rᵦ = '+RB.toFixed(1)+' Н',w*.07,h*.75,12,themeColor('--scene-ink','#54283b'),true);
 text('Балка в равновесии · Rₐ + Rᵦ = (mб + mг)g',w*.07,h*.84,11,themeColor('--scene-ink','#54283b'),true);
}
function renderOsc3D(){
 const waveMode=['oscWave','oscStanding','oscSound'].includes(active);
 const layer=document.getElementById('dynamics3DCanvas');
 if(layer)layer.style.visibility=waveMode?'hidden':'visible';
 if(waveMode||!window.THREE)return;
 if(!dynamics3D.renderer||dynamics3D.model!==active)setupDynamics3D();
 const d=dynamics3D;if(!d.renderer||!d.scene)return;
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 d.renderer.setSize(r.width,r.height,false);d.camera.aspect=r.width/r.height;d.camera.updateProjectionMatrix();
 const v=values,t=elapsed;
 const removeLine=(line)=>{if(line){d.group.remove(line);line.geometry.dispose();}};
 const setRope=(rig,point)=>{
  removeLine(rig.rope);
  rig.rope=dynLine(d.group,rig.anchor,point,.024,d.materials.darkSteel);
  rig.bob.position.copy(point);
 };
 const setVerticalCoil=(rig,displacement,topOffset=0)=>{
  if(!rig)return;
  rig.mass.position.y=rig.eqY-displacement;
  const top=rig.topY+topOffset,bottom=rig.mass.position.y+.30,turns=12,steps=264,pts=[];
  if(rig.topBeam)rig.topBeam.position.y=3.45+topOffset;
  for(let i=0;i<=steps;i++){
   const q=i/steps,angle=q*turns*Math.PI*2;
   pts.push(new THREE.Vector3(rig.cx+Math.cos(angle)*.155,top-(top-bottom)*q,.88));
  }
  const curve=new THREE.CatmullRomCurve3(pts);
  removeLine(rig.coil);
  rig.coil=new THREE.Mesh(new THREE.TubeGeometry(curve,steps,.058,10,false),d.materials.steel);
  rig.coil.castShadow=true;rig.coil.receiveShadow=true;d.group.add(rig.coil);
 };
 let T,A,beta=0,omega=0;
 if(active==='oscPend'){
  T=2*Math.PI*Math.sqrt(v.lp/10);A=v.ap*Math.PI/180;omega=2*Math.PI/T;
  const rig=d.oscPendulum,len=Math.max(.65,Math.min(2.35,v.lp*.72)),angle=A*Math.cos(omega*t);
  const p=new THREE.Vector3(rig.anchor.x+len*Math.sin(angle),rig.anchor.y-len*Math.cos(angle),.05);
  setRope(rig,p);
 }else if(active==='oscSpring'){
  T=2*Math.PI*Math.sqrt(v.ms/v.ks);A=v.xs;omega=2*Math.PI/T;
  const x=A*Math.exp(-beta*t)*Math.cos(omega*t);
  setVerticalCoil(d.oscVerticalSpring,Math.max(-.68,Math.min(.68,x*.88)));
 }else if(active==='oscHarm'||active==='oscDamped'){
  T=active==='oscHarm'?v.Th:v.Td;A=active==='oscHarm'?v.Ah:v.Ad;beta=active==='oscDamped'?v.bd:0;omega=2*Math.PI/T;
  const envelope=Math.exp(-beta*t),x=A*envelope*Math.cos(omega*t);
  const pRig=d.oscPairedPendulum,sRig=d.oscPairedSpring;
  const angle=Math.max(-.58,Math.min(.58,x*.32));
  const len=1.58,p=new THREE.Vector3(pRig.anchor.x+len*Math.sin(angle),pRig.anchor.y-len*Math.cos(angle),.05);
  setRope(pRig,p);
  setVerticalCoil(sRig,Math.max(-.68,Math.min(.68,x*.72)));
 }else if(active==='oscRes'){
  const omega0=2;omega=v.wr;T=2*Math.PI/omega;
  const den=Math.sqrt((omega0*omega0-omega*omega)**2+(2*v.br*omega)**2);
  A=Math.min(1.5,v.Fr/Math.max(.1,den));
  const phase=Math.atan2(2*v.br*omega,omega0*omega0-omega*omega);
  const x=A*Math.cos(omega*t-phase),driver=.12*Math.cos(omega*t);
  setVerticalCoil(d.oscVerticalSpring,Math.max(-.68,Math.min(.68,x*.72)),driver);
  if(d.resDriverRod)d.resDriverRod.position.y=2.72+driver;
  if(d.resDriverTop)d.resDriverTop.position.y=2.95+driver;
  if(d.resLink){removeLine(d.resLink);d.resLink=dynLine(d.group,new THREE.Vector3(-1.55,2.95+driver,.02),new THREE.Vector3(-.72,3.45+driver,.02),.045,d.materials.brass);}
 }
 d.renderer.render(d.scene,d.camera);
}
function drawOsc(w,h){
 renderOsc3D();
 ctx.clearRect(0,0,w,h);
 const v=values,t=elapsed;
 const round=(x,y,ww,hh,r,fill,stroke)=>{
  ctx.beginPath();ctx.roundRect(x,y,ww,hh,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
 };
 const label=(str,x,y,color='#34423a',size=11,weight=600)=>{
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial, sans-serif';ctx.fillText(str,x,y);
 };
 const arrow=(x1,y1,x2,y2,color='#65745e',width=2)=>{
  const a=Math.atan2(y2-y1,x2-x1);
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-9*Math.cos(a-.45),y2-9*Math.sin(a-.45));ctx.lineTo(x2-9*Math.cos(a+.45),y2-9*Math.sin(a+.45));ctx.closePath();ctx.fill();
 };
 const grid=(bg='#f1f3ed')=>{
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.save();ctx.strokeStyle='rgba(94,110,97,.09)';ctx.lineWidth=1;
  for(let x=0;x<w;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
  for(let y=0;y<h;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  ctx.restore();
 };
 let T=1,A=1,extra='';
 if(active==='oscPend'){T=2*Math.PI*Math.sqrt(v.lp/10);A=v.ap;extra='МАТЕМАТИЧЕСКИЙ МАЯТНИК';}
 else if(active==='oscSpring'){T=2*Math.PI*Math.sqrt(v.ms/v.ks);A=v.xs;extra='ПРУЖИННЫЙ МАЯТНИК';}
 else if(active==='oscHarm'){T=v.Th;A=v.Ah;extra='ГАРМОНИЧЕСКИЕ КОЛЕБАНИЯ';}
 else if(active==='oscDamped'){T=v.Td;A=v.Ad*Math.exp(-v.bd*t);extra='ЗАТУХАЮЩИЕ КОЛЕБАНИЯ';}
 else if(active==='oscRes'){T=2*Math.PI/v.wr;A=Math.min(1.5,v.Fr/Math.max(.1,Math.sqrt((4-v.wr*v.wr)**2+(2*v.br*v.wr)**2)));extra='РЕЗОНАНС';}
 else if(active==='oscWave'){T=v.lw/v.vw;A=v.Aw;extra='БЕГУЩАЯ МЕХАНИЧЕСКАЯ ВОЛНА';}
 else if(active==='oscStanding'){T=2*v.Ls/(v.ns*v.vst);A=v.As;extra='СТОЯЧАЯ ВОЛНА';}
 else{T=1/v.Fs;A=1;extra='ЗВУКОВАЯ ВОЛНА';}
 if(['oscWave','oscStanding','oscSound'].includes(active)){
  grid('#f1f3ed');
  round(14,12,w-28,h-24,18,'rgba(255,255,255,.62)','#dfe4da');
  label(extra,28,34,'#35443a',11,700);
  label('ФИЗИЧЕСКАЯ МОДЕЛЬ · ДВИЖЕНИЕ СРЕДЫ',28,51,'#7a867b',8,600);
  const left=w*.105,right=w*.91,span=right-left;
  if(active==='oscWave'){
   const base=h*.56,amp=Math.min(h*.17,Math.max(9,v.Aw*65)),cycles=12/v.lw;
   const sourceX=left-22,clampX=right+10;
   // Optical bench and mechanical vibrator.
   const deckY=base+h*.19;
   const deck=ctx.createLinearGradient(0,deckY-8,0,deckY+26);deck.addColorStop(0,'#aeb8ad');deck.addColorStop(.35,'#e1e5dc');deck.addColorStop(1,'#87958a');
   round(left-35,deckY,span+78,25,6,deck,'#7f8b80');
   round(sourceX-24,base-37,34,74,7,'#46554a','#29362f');
   ctx.fillStyle='#d4a65c';ctx.beginPath();ctx.arc(sourceX-7,base,14,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#fff0c8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(sourceX-7,base,8,0,Math.PI*2);ctx.stroke();
   round(clampX-5,base-33,22,66,4,'#58665b','#354239');
   // Equilibrium line and travelling string.
   ctx.save();ctx.setLineDash([5,5]);ctx.strokeStyle='#9da99c';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(left,base);ctx.lineTo(right,base);ctx.stroke();ctx.restore();
   const phase=(u)=>2*Math.PI*(u*cycles)-2*Math.PI*t/T;
   const yAt=(u)=>base-amp*Math.sin(phase(u));
   ctx.save();ctx.shadowColor='rgba(43,117,132,.35)';ctx.shadowBlur=10;ctx.strokeStyle='#3b91a0';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();
   for(let i=0;i<=320;i++){const u=i/320,x=left+u*span,y=yAt(u);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.restore();
   ctx.strokeStyle='#d6f1e9';ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<=320;i++){const u=i/320,x=left+u*span,y=yAt(u)-1.4;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
   // Material points move vertically while the wave travels horizontally.
   for(let i=0;i<=24;i++){const u=i/24,x=left+u*span,y=yAt(u);ctx.fillStyle='#c38d45';ctx.beginPath();ctx.arc(x,y,3.4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff5d8';ctx.lineWidth=1;ctx.stroke();}
   arrow(left+span*.43,base+amp+28,left+span*.63,base+amp+28,'#b36c4f',2);
   label('НАПРАВЛЕНИЕ ПЕРЕНОСА ЭНЕРГИИ',left+span*.34,base+amp+48,'#8a604c',8,700);
   // One-wavelength ruler and amplitude marker.
   const lambdaPx=Math.min(span,span*v.lw/12),bx=left+Math.min(span*.08,18),by=base-amp-19;
   ctx.strokeStyle='#b88a43';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+lambdaPx,by);ctx.moveTo(bx,by-5);ctx.lineTo(bx,by+5);ctx.moveTo(bx+lambdaPx,by-5);ctx.lineTo(bx+lambdaPx,by+5);ctx.stroke();
   label('λ = '+v.lw.toFixed(1)+' м',bx+Math.max(8,lambdaPx*.5-25),by-7,'#9b7134',10,700);
   const crestX=left+span*(.25/Math.max(.25,cycles)),crestY=yAt(.25/Math.max(.25,cycles));
   ctx.strokeStyle='#c46a58';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(crestX,base);ctx.lineTo(crestX,crestY);ctx.stroke();ctx.setLineDash([]);
   label('A',crestX+7,(base+crestY)/2,'#b85c4c',11,700);
   label('ВИБРАТОР',sourceX-29,base-49,'#657268',8,700);label('ЗАКРЕПЛЕНИЕ',clampX-22,base-45,'#657268',8,700);
   label('t = '+t.toFixed(2)+' с',28,h-20,'#68776b',10,600);
   label('T = '+T.toFixed(2)+' с  ·  f = '+(1/T).toFixed(2)+' Гц',w*.42,h-20,'#68776b',10,600);
  }else if(active==='oscStanding'){
   const base=h*.56,amp=Math.min(h*.15,Math.max(9,v.As*37)),n=Math.max(1,Math.round(v.ns)),omega=2*Math.PI/T,k=n*Math.PI;
   const y1=(u)=>base-amp*Math.sin(k*u-omega*t),y2=(u)=>base-amp*Math.sin(k*u+omega*t),yr=(u)=>base-2*amp*Math.sin(k*u)*Math.cos(omega*t);
   const deckY=base+h*.18;round(left-30,deckY,span+60,22,5,'#cbd2c8','#8e9b90');
   for(const x of [left-5,right-5]){round(x,base-43,12,86,3,'#48564c','#2d3932');round(x-7,base-46,26,9,3,'#d1a35a','#8e6d3e');}
   ctx.save();ctx.setLineDash([5,5]);ctx.strokeStyle='#a5afa4';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,base);ctx.lineTo(right,base);ctx.stroke();ctx.restore();
   const path=(fn,color,width,dash)=>{ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash||[]);ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=280;i++){const u=i/280,x=left+u*span,y=fn(u);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.restore();};
   path(y1,'rgba(47,145,164,.65)',1.8,[5,4]);path(y2,'rgba(206,116,82,.7)',1.8,[5,4]);path(yr,'#355d70',4,[]);
   for(let j=0;j<=n;j++){const u=j/n,x=left+u*span;ctx.fillStyle='#c49a50';ctx.beginPath();ctx.arc(x,base,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff5d8';ctx.lineWidth=1.2;ctx.stroke();label('УЗЕЛ',x-13,base+20,'#8c6b37',7,700);}
   for(let j=0;j<n;j++){const u=(j+.5)/n,x=left+u*span,y=yr(u);ctx.fillStyle='#e07b61';ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fill();}
   label('ПАДАЮЩАЯ',left+8,base-amp-18,'#2f91a4',8,700);label('ОТРАЖЁННАЯ',left+span*.36,base-amp-18,'#ce7452',8,700);label('РЕЗУЛЬТАТ',right-75,base-amp-18,'#355d70',8,700);
   label('Узлы неподвижны · пучности колеблются с максимальной амплитудой',28,h-20,'#68776b',9,600);
  }else{
   const tubeY=h*.47,tubeH=74,tubeTop=tubeY-tubeH/2,tubeBottom=tubeY+tubeH/2,physicalLength=2,lambda=v.Vs/v.Fs,shiftPx=span/physicalLength*.035;
   // Acoustic tube with speaker, transparent wall and end sensor.
   const tubeGrad=ctx.createLinearGradient(0,tubeTop,0,tubeBottom);tubeGrad.addColorStop(0,'rgba(177,211,211,.10)');tubeGrad.addColorStop(.5,'rgba(196,225,222,.48)');tubeGrad.addColorStop(1,'rgba(139,179,174,.16)');
   round(left-12,tubeTop,span+24,tubeH,15,tubeGrad,'#849b91');
   round(left-42,tubeTop-12,34,tubeH+24,7,'#46554a','#2e3b34');
   ctx.fillStyle='#d2a35a';ctx.beginPath();ctx.arc(left-25,tubeY,18,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff0c8';ctx.lineWidth=2;ctx.stroke();
   round(right+8,tubeTop-8,17,tubeH+16,4,'#64776b','#344239');
   // Pressure zones and moving air molecules; displacement is magnified for visibility.
   const count=96,phaseAt=(u)=>2*Math.PI*(u*physicalLength/lambda)-2*Math.PI*t/T;
   for(let i=0;i<count;i++){
    const u=i/(count-1),phase=phaseAt(u),x=left+u*span+shiftPx*Math.sin(phase),y=tubeY+Math.sin(i*2.399)*tubeH*.19;
    const compression=Math.cos(phase)<0,rad=2.5+(compression?1.1:0);
    ctx.fillStyle=compression?'#c86d58':'#4b91a0';ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2);ctx.fill();
   }
   label('ИСТОЧНИК ЗВУКА',left-45,tubeTop-22,'#657268',8,700);label('СРЕДА: ВОЗДУХ',left+span*.43,tubeTop-15,'#657268',8,700);
   label('СЖАТИЕ',left+span*.16,tubeBottom+19,'#b45f4e',9,700);label('РАЗРЕЖЕНИЕ',left+span*.55,tubeBottom+19,'#3f8290',9,700);
   arrow(left+span*.25,tubeBottom+34,left+span*.7,tubeBottom+34,'#718477',1.8);
   // Pressure variation is graphed separately: sound itself is longitudinal.
   const graphY=h*.79,graphAmp=17;ctx.strokeStyle='#c4cbc1';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,graphY);ctx.lineTo(right,graphY);ctx.stroke();
   ctx.strokeStyle='#c86d58';ctx.lineWidth=2.4;ctx.beginPath();
   for(let i=0;i<=260;i++){const u=i/260,x=left+u*span,y=graphY-graphAmp*Math.cos(phaseAt(u));i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
   label('ИЗМЕНЕНИЕ ДАВЛЕНИЯ ВДОЛЬ ТРУБЫ',left,graphY+31,'#68776b',8,700);
   label('λ = '+lambda.toFixed(2)+' м  ·  f = '+v.Fs.toFixed(0)+' Гц',left,h-17,'#68776b',10,600);
   label('Частицы колеблются вдоль направления распространения →',w*.43,h-17,'#68776b',8,600);
  }
  return;
 }
 // 3D apparatus labels: one pendulum, one spring, or a side-by-side comparison.
 if(active==='oscHarm'||active==='oscDamped'){
  round(18,16,w*.43,29,8,'rgba(248,250,244,.9)','#d9dfd4');label('МАТЕМАТИЧЕСКИЙ МАЯТНИК',28,35,themeColor('--scene-ink','#54283b'),9,700);
  round(w*.52,16,w*.34,29,8,'rgba(248,250,244,.9)','#d9dfd4');label('ПРУЖИННЫЙ МАЯТНИК',w*.54,35,themeColor('--scene-ink','#54283b'),9,700);
  label('x(t) = '+(A*Math.cos(2*Math.PI*t/T)).toFixed(2)+' м',28,h-18,themeColor('--scene-muted','#885d70'),10,700);
  label('T = '+T.toFixed(2)+' с',w*.72,h-18,themeColor('--scene-muted','#885d70'),10,700);
 }else{
  round(18,16,Math.min(w*.55,260),29,8,'rgba(248,250,244,.9)','#d9dfd4');label(extra,28,35,themeColor('--scene-ink','#54283b'),9,700);
  label('t = '+t.toFixed(2)+' с',28,h-18,themeColor('--scene-muted','#885d70'),10,700);
  label('T = '+T.toFixed(2)+' с',w*.42,h-18,themeColor('--scene-muted','#885d70'),10,700);
  label('A = '+A.toFixed(2),w*.75,h-18,'#a65d4e',10,700);
 }
}
function updateResults(){if(active==='staticsForces'){const g=10,a=values.aS*Math.PI/180,b=values.bS*Math.PI/180,den=Math.sin(a+b),T1=values.mS*g*Math.cos(b)/den,T2=values.mS*g*Math.cos(a)/den;$('#result').textContent='T₁ = '+T1.toFixed(2)+' Н · T₂ = '+T2.toFixed(2)+' Н · mg = '+(values.mS*g).toFixed(2)+' Н';}else if(active==='staticsLever'){const P=values.mL*10,F=P*values.aL/values.bL,M=P*values.aL;$('#result').textContent='P = '+P.toFixed(2)+' Н · F = '+F.toFixed(2)+' Н · M = '+M.toFixed(2)+' Н·м';}else if(active==='staticsBeam'){const RA=10*(values.mB/2+values.mP*(1-values.xP)),RB=10*(values.mB/2+values.mP*values.xP);$('#result').textContent='Rₐ = '+RA.toFixed(2)+' Н · Rᵦ = '+RB.toFixed(2)+' Н · Rₐ+Rᵦ = '+(RA+RB).toFixed(2)+' Н';}else if(active==='circular'){const R=values.r,v=values.vc,omega=v/R,T=2*Math.PI/omega,an=v*v/R;$('#result').textContent=`ω = ${omega.toFixed(2)} рад/с · aₙ = ${an.toFixed(2)} м/с² · T = ${T.toFixed(2)} с`;}else if(active==='projectile'){const v=values.vp,theta=values.angle*Math.PI/180,h0=values.h0,g=10,vy=v*Math.sin(theta),vx=v*Math.cos(theta),flight=(vy+Math.sqrt(vy*vy+2*g*h0))/g,range=vx*flight,maxY=h0+vy*vy/(2*g);$('#result').textContent=`Время полёта = ${flight.toFixed(2)} с · дальность = ${range.toFixed(2)} м · Hmax = ${maxY.toFixed(2)} м`;}else if(['energy','energyPend','energyFall'].includes(active)){const m=values.m,h=values.h,g=10;let ep,ek,total;if(active==='energy'){const L=12,hh=Math.min(h,L*.95),a=g*hh/L,tEnd=Math.sqrt(2*L/a),t=elapsed%(tEnd+1.15),sNow=Math.min(L,.5*a*Math.min(t,tEnd)**2),hNow=Math.max(0,hh*(1-sNow/L)),v=Math.sqrt(Math.max(0,2*g*(hh-hNow)));ek=.5*m*v*v;ep=m*g*hNow;}else if(active==='energyFall'){const tEnd=Math.sqrt(2*h/g),t=elapsed%(tEnd+1),drop=Math.min(h,.5*g*t*t),v=Math.sqrt(2*g*drop);ep=m*g*(h-drop);ek=.5*m*v*v;}else{const Lp=12,theta0=Math.acos(Math.max(-1,Math.min(1,1-h/Lp))),correction=1+theta0**2/16+11*theta0**4/3072+173*theta0**6/737280,T=2*Math.PI*Math.sqrt(Lp/g)*correction,angle=theta0*Math.cos(2*Math.PI*elapsed/T),height=Lp*(1-Math.cos(angle));ep=m*g*height;ek=.5*m*Math.max(0,2*g*(h-height));}total=ep+ek;$('#result').textContent=`Eₖ = ${ek.toFixed(2)} Дж · Eₚ = ${ep.toFixed(2)} Дж · E = ${total.toFixed(2)} Дж`;}else if(active==='uniform'){const v=values.vu,t=elapsed%Math.max(1,75/Math.max(v,.01)),s=Math.min(75,v*t);$('#result').textContent='v = '+v.toFixed(2)+' м/с · s = '+s.toFixed(2)+' м';}else if(active==='freefall'){const g=10,h0=values.hf,tEnd=Math.sqrt(2*h0/g),t=Math.min(elapsed%(tEnd+1.2),tEnd),v=g*t,s=.5*g*t*t;$('#result').textContent='v = '+v.toFixed(2)+' м/с · h = '+Math.max(0,h0-s).toFixed(2)+' м · tпад = '+tEnd.toFixed(2)+' с';}else if(active==='motion'){const v0=values.v0,a=values.a,limit=50,tEnd=a>0?(-v0+Math.sqrt(v0*v0+2*a*limit))/a:limit/Math.max(v0,.1),simT=Math.min(elapsed%(tEnd+1),tEnd),v=v0+a*simT,s=v0*simT+.5*a*simT*simT;$('#result').textContent='v(t) = '+v.toFixed(2)+' м/с · s(t) = '+s.toFixed(2)+' м'}else if(active.startsWith('osc')){let T,A,om,b=0,extra='';if(active==='oscPend'){T=2*Math.PI*Math.sqrt(values.lp/10);A=values.ap*Math.PI/180;om=2*Math.PI/T;extra='g=10 м/с²';}else if(active==='oscSpring'){T=2*Math.PI*Math.sqrt(values.ms/values.ks);A=values.xs;om=2*Math.PI/T;}else if(active==='oscHarm'){T=values.Th;A=values.Ah;om=2*Math.PI/T;}else if(active==='oscDamped'){T=values.Td;A=values.Ad;om=2*Math.PI/T;b=values.bd;extra='A(t)='+ (A*Math.exp(-b*elapsed)).toFixed(2)+' м';}else if(active==='oscRes'){om=values.wr;T=2*Math.PI/om;A=Math.min(1.5,values.Fr/Math.max(.1,Math.sqrt((4-om*om)**2+(2*values.br*om)**2)));extra='Амплитуда отклика ≈'+A.toFixed(2)+' усл.';}else if(active==='oscWave'){A=values.Aw;T=values.lw/values.vw;om=2*Math.PI/T;extra='f='+ (1/T).toFixed(2)+' Гц · λ='+values.lw+' м';}else if(active==='oscStanding'){A=values.As;T=2*values.Ls/(values.ns*values.vst);om=2*Math.PI/T;extra='λₙ='+ (2*values.Ls/values.ns).toFixed(2)+' м · v='+values.vst+' м/с';}else{A=1;T=1/values.Fs;om=2*Math.PI/T;extra='λ='+ (values.Vs/values.Fs).toFixed(2)+' м';}$('#result').textContent='T='+(T<.1?(T*1000).toFixed(2)+' мс':T.toFixed(2)+' с')+' · x(t)='+(A*Math.exp(-b*elapsed)*Math.cos(om*elapsed)).toFixed(2)+' · '+extra;}else if(active==='momentum'||active==='collision'){const [v1f,v2f]=calcCollision(),p0=values.m1*values.v1+values.m2*values.v2,pf=values.m1*v1f+values.m2*v2f,k0=.5*values.m1*values.v1**2+.5*values.m2*values.v2**2,kf=.5*values.m1*v1f**2+.5*values.m2*v2f**2;$('#result').textContent='p до = '+p0.toFixed(2)+' · p после = '+pf.toFixed(2)+' кг·м/с · Eк до = '+k0.toFixed(2)+' Дж · Eк после = '+kf.toFixed(2)+' Дж';}else if(active==='impulse'){const J=values.Fi*values.ti;$('#result').textContent='J = '+J.toFixed(2)+' Н·с · Δp = '+J.toFixed(2)+' кг·м/с · v = '+(values.v0i+J/values.mi).toFixed(2)+' м/с';}else if(['electroCharges','electroField','electroVoltage','capacitor','magWire','magCoil','magAmpere','magLorentz','magCurrents','indFlux','indFaraday','indLenz','indTransformer'].includes(active)){let r='';if(active==='electroCharges'){const F=9e9*Math.abs(values.q1*values.q2)*1e-12/(values.rq*1e-2)**2;r='F = '+F.toFixed(3)+' Н · '+(values.q1===0||values.q2===0?'взаимодействия нет':values.q1*values.q2>0?'отталкиваются':'притягиваются');}else if(active==='electroField'){const E=9e9*Math.abs(values.qE)*1e-6/(values.rE*1e-2)**2;r='E = '+E.toExponential(3)+' Н/Кл';}else if(active==='electroVoltage'){r='E = '+(values.Vpl/(values.dpl/100)).toFixed(2)+' В/м';}else if(active==='capacitor'){const Q=values.Ccap*values.Ucap,W=.5*values.Ccap*1e-6*values.Ucap**2;r='Q = '+Q.toFixed(2)+' мкКл · W = '+W.toFixed(4)+' Дж';}else if(active==='magWire'){r='B = '+(2e-7*values.Iw/(values.rw/100)).toExponential(3)+' Тл';}else if(active==='magCoil'){r='B = '+(4*Math.PI*1e-7*values.Ncoil*values.Icoil/(values.Lcoil/100)).toExponential(3)+' Тл · '+(values.Icoil===0?'тока нет':values.Icoil>0?'N справа':'N слева');}else if(active==='magAmpere'){r='F = '+(values.Ia*values.Ba*(values.La/100)*Math.sin(values.angA*Math.PI/180)).toFixed(3)+' Н';}else if(active==='magLorentz'){r='F = '+Math.abs(values.qL*1e-6*values.vL*values.BL*Math.sin(values.angL*Math.PI/180)).toExponential(3)+' Н';}else if(active==='magCurrents'){r='F/L = '+(2e-7*values.Ic1*values.Ic2/(values.dc/100)).toExponential(3)+' Н/м · '+(values.dirC===0?'притяжение':'отталкивание');}else if(active==='indFlux'){r='Φ = '+(values.Bind*values.Aind*1e-4*Math.cos(values.phiAng*Math.PI/180)).toFixed(5)+' Вб';}else if(active==='indFaraday'||active==='indLenz'){const N=values.Nind,z=Math.max(-.2,Math.min(.2,values.zind/100+values.vind*elapsed)),v=(paused||(z===.2&&values.vind>0)||(z===-.2&&values.vind<0))?0:values.vind,a=values.aind/100,R=values.Rind,B0=.2,phi0=B0*Math.PI*a*a,den=1+z*z/(a*a),dPhidz=-3*z*phi0/(a*a*Math.pow(den,2.5)),emf=-N*dPhidz*v,current=emf/R;r='Φ₁ = '+(phi0/Math.pow(den,1.5)).toExponential(3)+' Вб · ε = '+emf.toExponential(3)+' В · I = '+current.toExponential(3)+' А';}else if(active==='indTransformer'){r='U₂ = '+(values.Utr*values.N2tr/values.N1tr).toFixed(2)+' В';}$('#result').textContent=r;}else if(active==='ohm'){$('#result').textContent=`I = ${(values.U/values.R).toFixed(3)} А`}else if(['spring','friction','buoyancy','incline','newton'].includes(active)){let r='';if(active==='spring')r=`Fупр=${(-values.k*values.dx).toFixed(2)} Н`;if(active==='friction'){const fr=values.mu*values.mf*10,actual=Math.min(values.pull,fr),net=Math.max(0,values.pull-fr);r=`Fтр=${actual.toFixed(2)} Н · ΣFₓ=${net.toFixed(2)} Н · a=${(net/values.mf).toFixed(2)} м/с²`;}if(active==='buoyancy'){const V=values.vol,rho=values.rho,rb=values.rbody,Vsub=V*Math.min(1,rb/rho),fa=rho*10*Vsub,P=rb*V*10;r=`Vпогр=${Vsub.toFixed(4)} м³ · FА=${fa.toFixed(2)} Н · P=${P.toFixed(2)} Н`;}if(active==='incline')r=`mg=${(values.mi*10).toFixed(2)} Н · N=${(values.mi*10*Math.cos(values.incl*Math.PI/180)).toFixed(2)} Н`;if(active==='newton')r='ΣFₓ='+(values.f1+values.f2+values.f5-values.f3-values.fres-values.f6).toFixed(2)+' Н · a=ΣF/m='+((values.f1+values.f2+values.f5-values.f3-values.fres-values.f6)/values.massN).toFixed(2)+' м/с² · N=mg='+(values.massN*10).toFixed(2)+' Н';$('#result').textContent=r;}else if(active==='optics'){const a=values.alpha*Math.PI/180,sb=values.n1*Math.sin(a)/1.5,b=sb<=1?Math.asin(sb)*180/Math.PI:null;$('#result').textContent=b===null?'Для этих параметров преломлённый луч не существует':`α = ${values.alpha.toFixed(1)}° · β = ${b.toFixed(2)}° · n₁ = ${values.n1.toFixed(2)} · n₂ = 1,50`}}
const oldUpdateResults=updateResults;updateResults=function(){if(['ohm','series','parallel','power','heating'].includes(active)){let R,I,P,Q;if(active==='ohm'){I=values.U/values.R;P=values.U*I;$('#result').textContent='I = '+I.toFixed(2)+' А · P = '+P.toFixed(2)+' Вт';}else if(active==='series'){R=values.R1s+values.R2s;I=values.Us/R;$('#result').textContent='Rобщ = '+R.toFixed(2)+' Ом · I = '+I.toFixed(2)+' А · U₁ = '+(I*values.R1s).toFixed(2)+' В · U₂ = '+(I*values.R2s).toFixed(2)+' В';}else if(active==='parallel'){R=1/(1/values.R1p+1/values.R2p);const i1=values.Up/values.R1p,i2=values.Up/values.R2p;$('#result').textContent='Rобщ = '+R.toFixed(2)+' Ом · I₁ = '+i1.toFixed(2)+' А · I₂ = '+i2.toFixed(2)+' А · Iобщ = '+(i1+i2).toFixed(2)+' А';}else if(active==='power'){I=values.Uw/values.Rw;P=values.Uw*I;$('#result').textContent='I = '+I.toFixed(2)+' А · P = '+P.toFixed(2)+' Вт · W за 1 с = '+P.toFixed(2)+' Дж';}else{Q=values.Ih*values.Ih*values.Rh*values.th;$('#result').textContent='Q = '+Q.toFixed(2)+' Дж · P = '+(Q/values.th).toFixed(2)+' Вт';}return;}if(['reflection','optics','lens','diverging','prism','mirrors'].includes(active)){if(active==='reflection')$('#result').textContent='Угол отражения β = '+values.ar.toFixed(1)+'°';if(active==='optics'){const beta=Math.asin(Math.max(-1,Math.min(1,values.n1*Math.sin(values.alpha*Math.PI/180)/1.5)))*180/Math.PI;$('#result').textContent='n₂ = 1,50 · угол преломления β = '+beta.toFixed(1)+'°';}if(active==='lens'||active==='diverging'){const collecting=active==='lens',f=collecting?values.fl:-values.fd,d=collecting?values.do:values.dd,den=1/f-1/d,di=Math.abs(den)<1e-9?Infinity:1/den;$('#result').textContent=Number.isFinite(di)?'f = '+di.toFixed(2)+' см (расстояние до изображения) · увеличение Γ = '+(-di/d).toFixed(2)+'×':'Предмет в фокусе: изображение на бесконечности';}if(active==='prism')$('#result').textContent='Угол призмы = '+values.dp+'° · направление спектра изменяется';if(active==='mirrors')$('#result').textContent='d = '+values.dm+' см · y = '+values.my+' см';return;}oldUpdateResults();};
const previousStaticsResults=updateResults;updateResults=function(){if(active==='staticsLever'){const m=values.mL,l1=values.aL,l2=values.bL,P1=m*10,P2=P1*l1/l2;if(leverType==='first')$('#result').textContent='P₁ = '+P1.toFixed(2)+' Н ↓ · P₂ = '+P2.toFixed(2)+' Н ↓ · M₁ = M₂ = '+(P1*l1).toFixed(2)+' Н·м · 1-й род';else $('#result').textContent='P = '+P1.toFixed(2)+' Н ↓ · F = '+(P1*l1/l2).toFixed(2)+' Н ↑ · M = '+(P1*l1).toFixed(2)+' Н·м · 2-й род';return;}previousStaticsResults();};
function drawAndUpdate(){updateResults();draw();}
const thMat={water:{n:'Вода',c:4186,tm:0,tb:100,lam:334,L:2256,col:'#4f9fc7'},ethanol:{n:'Этанол',c:2440,tm:-114,tb:78.3,lam:104,L:854,col:'#8f78d5'},aluminum:{n:'Алюминий',c:900,tm:660,tb:2520,lam:380,L:11400,col:'#92978e'},iron:{n:'Железо',c:449,tm:1538,tb:2861,lam:247,L:6090,col:'#78828d'}};
const thFuel={wood:{n:'Дрова',q:16},ethanol:{n:'Этанол',q:26.8},methane:{n:'Метан',q:50}},thGas={air:{n:'Воздух',M:.029,col:themeColor('--ui-accent-strong','#a94370')},helium:{n:'Гелий',M:.004,col:themeColor('--ui-accent-strong','#a94370')},co2:{n:'Углекислый газ',M:.044,col:themeColor('--ui-accent','#d96f9b')}};
const th={mat:'water',matA:'water',matB:'water',fuel:'wood',gas:'air',phase:'melt',direction:'heat'};
const thAdd=(id,title,sub,desc,params,formula,explain)=>catalog[id]={area:'thermo',tag:'ТЕРМОДИНАМИКА · '+sub,title,desc,params,formula,explain};
thAdd('thMolecules','Движение молекул','МКТ','Меняй температуру и наблюдай, как быстрее движутся частицы газа.',[{key:'tMol',label:'Температура T',min:80,max:900,step:10,val:300,unit:'К'},{key:'nMol',label:'Число частиц',min:6,max:24,step:1,val:14,unit:''}],'⟨Eₖ⟩ = 3kT/2 · vᵣₘₛ = √(3RT/M)','Скорости на рисунке условные, но растут с температурой.');
thAdd('thGas','Идеальный газ с поршнем','МКТ','Давление меняется вместе с температурой, количеством газа и объёмом.',[{key:'nGas',label:'Количество газа ν',min:.1,max:3,step:.1,val:1,unit:'моль'},{key:'tGas',label:'Температура T',min:100,max:900,step:10,val:300,unit:'К'},{key:'vGas',label:'Объём V',min:2,max:20,step:.5,val:10,unit:'л'}],'pV = νRT','Идеальный газ; R = 8,314 Дж/(моль·К).');
thAdd('thWork','Работа газа','МКТ','Газ поднимает поршень при расширении; при сжатии работа направлена на газ.',[{key:'pWork',label:'Давление p',min:50,max:300,step:10,val:100,unit:'кПа'},{key:'v0Work',label:'Начальный объём',min:3,max:10,step:.5,val:5,unit:'л'},{key:'dvWork',label:'Изменение объёма ΔV',min:-1,max:5,step:.1,val:2,unit:'л'}],'A = pΔV (p постоянно)','1 кПа·л = 1 Дж; знак показывает, кто совершает работу.');
thAdd('thFirstLaw','Первый закон термодинамики','МКТ','Смотри, как тепло и работа меняют запас энергии газа.',[{key:'qFirst',label:'Тепло, полученное газом Q',min:-5000,max:5000,step:100,val:2000,unit:'Дж'},{key:'aFirst',label:'Работа, совершённая газом A',min:-5000,max:5000,step:100,val:500,unit:'Дж'}],'ΔU = Q − A','Плюс у Q: газ нагрели. Плюс у A: газ сам толкнул поршень. Нагрев добавляет энергию, работа газа её расходует. Например: +2000 Дж − 500 Дж = запас газа вырос на 1500 Дж.');
thAdd('thHeating','Нагревание вещества','НАГРЕВАНИЕ','Выбери вещество и измени массу или повышение температуры.',[{key:'mHeat',label:'Масса m',min:.1,max:5,step:.1,val:1,unit:'кг'},{key:'dtHeat',label:'Изменение температуры ΔT',min:1,max:55,step:1,val:20,unit:'°C = K'}],'Q = cmΔT','Считаем в одном агрегатном состоянии; фазовый переход здесь не включён.');
thAdd('thPhase','Фазовые переходы','АГРЕГАТНЫЕ СОСТОЯНИЯ','Выбери вещество, тип перехода и направление; график показывает температуру перехода.',[{key:'mPhase',label:'Масса m',min:.1,max:5,step:.1,val:1,unit:'кг'},{key:'progress',label:'Доля перехода',min:0,max:100,step:1,val:50,unit:'%'}],'Плавление: Q = λm · Парообразование: Q = Lm','При обратном переходе тепло выделяется. Показана температура парообразования при давлении около 1 атм; температура кипения зависит от давления.');
thAdd('thBalance','Тепловой баланс','ТЕПЛООБМЕН','Поставь рядом тёплое и холодное тела: тепло перейдёт от тёплого к холодному, пока их температуры не сравняются.',[{key:'mA',label:'Масса тёплого тела',min:.2,max:5,step:.1,val:1,unit:'кг'},{key:'tA',label:'Начальная температура тёплого тела',min:10,max:70,step:1,val:70,unit:'°C'},{key:'mB',label:'Масса холодного тела',min:.2,max:5,step:.1,val:1,unit:'кг'},{key:'tB',label:'Начальная температура холодного тела',min:5,max:60,step:1,val:20,unit:'°C'}],'Тепло, отданное тёплым телом = тепло, полученное холодным телом','Расчёт для закрытой теплоизолированной системы: тепло наружу не уходит, агрегатные состояния не меняются. Общая температура зависит также от вещества и массы каждого тела.');
thAdd('thBurn','Горение и нагревание','ТЕПЛОВЫЕ ЯВЛЕНИЯ','Сожги небольшое количество топлива и посмотри, какая часть его тепла нагреет выбранное тело.',[{key:'mfuel',label:'Сколько сжигаем топлива',min:5,max:100,step:5,val:10,unit:'г'},{key:'mtarget',label:'Масса нагреваемого тела',min:1,max:3,step:.1,val:1,unit:'кг'},{key:'capture',label:'Доля тепла, дошедшая до тела',min:5,max:25,step:1,val:20,unit:'%'}],'Тепло от топлива = теплота сгорания × масса топлива · телу достаётся только часть','Модель начинается с температуры 20 °C. В реальности большая часть тепла уходит в воздух; ползунок показывает долю, дошедшую до тела. Топливо выбери в списке выше.');
thAdd('thSimpleEta','Простой КПД','КПД','Сравни затраченную энергию, полезную работу и потери.',[{key:'ein',label:'Затраченная энергия',min:100,max:10000,step:100,val:5000,unit:'Дж'},{key:'useful',label:'Полезная доля',min:5,max:100,step:1,val:60,unit:'%'}],'η = Aполезн/Qзатрач · 100%','Потери превращаются в другие виды энергии и не исчезают.');
thAdd('thEngine','Тепловая машина','КПД','Нагреватель передаёт тепло; часть становится работой, остаток уходит холодильнику.',[{key:'qh',label:'Теплота нагревателя Qₕ',min:1000,max:10000,step:100,val:6000,unit:'Дж'},{key:'qc',label:'Теплота холодильника Q𝚌',min:0,max:9000,step:100,val:2500,unit:'Дж'}],'A = Qₕ − Q𝚌 · η = A/Qₕ · 100%','В цикле Q𝚌 не может быть больше Qₕ.');
areas.thermo={name:'Термодинамика',subtitle:'Выбери подраздел: МКТ, нагревание и агрегатные состояния или КПД'};
const thOldOpen=openModel;openModel=function(id){Object.assign(th,{mat:'water',matA:'water',matB:'water',fuel:'wood',gas:'air',phase:'melt',direction:'heat'});thOldOpen(id);const sel=(title,id,items)=>'<div class="param"><label><span>'+title+'</span></label><select id="'+id+'" class="collision-select">'+items.map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join('')+'</select></div>',mats=Object.entries(thMat).map(([k,x])=>[k,x.n]);let h='';if(id==='thMolecules'||id==='thGas')h+=sel('Газ','thGasChoice',Object.entries(thGas).map(([k,x])=>[k,x.n]));if(id==='thHeating')h+=sel('Вещество','thMaterial',mats);if(id==='thPhase')h+=sel('Вещество','thMaterial',mats)+sel('Переход','thPhaseChoice',[['melt','Плавление / кристаллизация'],['vaporize','Парообразование / конденсация']])+sel('Направление','thDirection',[['heat','Нагревание'],['cool','Охлаждение']]);if(id==='thBalance')h+=sel('Вещество тёплого тела','thMaterialA',mats)+sel('Вещество холодного тела','thMaterialB',mats);if(id==='thBurn')h+=sel('Топливо','thFuel',Object.entries(thFuel).map(([k,x])=>[k,x.n]))+sel('Какое вещество нагреваем','thMaterial',mats);if(h)$('#params').innerHTML+='<div class="thermo-selects">'+h+'</div>';drawAndUpdate();};
const thOldArea=showArea;showArea=function(id){if(id!=='thermo')return thOldArea(id);currentArea=id;$('#models').classList.remove('hidden');$('#areaKicker').textContent='ТЕРМОДИНАМИКА';$('#areaTitle').textContent=areas.thermo.subtitle;$('#subsectionBack').classList.add('hidden');$('#mechanicsSubsections').classList.remove('hidden');$('#subsectionContent').classList.add('hidden');$('#modelGrid').classList.add('hidden');const g=$('#mechanicsSubsections').querySelector('.subsection-grid');if(g){g.innerHTML='<button class="subsection-card" data-subsection="thMkt"><span class="subsection-icon dynamics">МКТ</span><h3>МКТ</h3><p>Молекулы, состояние и работа газа.</p><span>4 модели →</span></button><button class="subsection-card" data-subsection="thHeat"><span class="subsection-icon dynamics">Q</span><h3>Нагревание и агрегатные состояния</h3><p>Нагрев, переходы, теплообмен и горение.</p><span>6 моделей →</span></button><button class="subsection-card" data-subsection="thEta"><span class="subsection-icon dynamics">F</span><h3>КПД</h3><p>Полезная работа и тепловая машина.</p><span>2 модели →</span></button>';g.classList.remove('hidden');}};
const thOldSub=showSubsection;showSubsection=function(id){const groups={thMkt:['thMolecules','thGas','thWork','thFirstLaw'],thHeat:['thHeating','thPhase','thBalance','thBurn','heatTransfer','humidity'],thEta:['thSimpleEta','thEngine']};if(!groups[id])return thOldSub(id);const back=$('#subsectionBack'),g=$('#mechanicsSubsections').querySelector('.subsection-grid');if(back){back.textContent='← Термодинамика';back.onclick=()=>{g.classList.remove('hidden');$('#subsectionContent').classList.add('hidden');$('#modelGrid').classList.add('hidden');};back.classList.remove('hidden');}g.classList.add('hidden');$('#subsectionContent').classList.remove('hidden');renderModels(groups[id]);$('#modelGrid').classList.remove('hidden');};
const thOldDraw=draw;draw=function(){thOldDraw();if(active&&active.startsWith('th'))drawThermo(canvas.clientWidth,canvas.clientHeight);};
const thOldResults=updateResults;updateResults=function(){if(!active||!active.startsWith('th'))return thOldResults();const v=values,a=thMat[th.mat],aa=thMat[th.matA],bb=thMat[th.matB];let s='';if(active==='thMolecules'){const g=thGas[th.gas];s='vᵣₘₛ ≈ '+Math.sqrt(3*8.314*v.tMol/g.M).toFixed(0)+' м/с · '+g.n+' · T = '+v.tMol+' К';}else if(active==='thGas')s='p = '+(v.nGas*8.314*v.tGas/v.vGas).toFixed(2)+' кПа';else if(active==='thWork')s='A = '+(v.pWork*v.dvWork).toFixed(1)+' Дж · Vкон = '+(v.v0Work+v.dvWork).toFixed(1)+' л';else if(active==='thFirstLaw'){const d=v.qFirst-v.aFirst,change=d>0?'внутренняя энергия выросла на ':d<0?'внутренняя энергия уменьшилась на ':'внутренняя энергия не изменилась: ';s='Газ получил Q = '+v.qFirst+' Дж; работа газа A = '+v.aFirst+' Дж. ΔU = Q − A = '+d+' Дж — '+change+Math.abs(d)+' Дж.';}else if(active==='thHeating')s='Q = '+(a.c*v.mHeat*v.dtHeat).toFixed(0)+' Дж · c('+a.n+') = '+a.c+' Дж/(кг·°C)';else if(active==='thPhase'){const melt=th.phase==='melt',temp=melt?a.tm:a.tb,L=melt?a.lam:a.L,Q=v.mPhase*L*v.progress/100,proc=melt?(th.direction==='heat'?'плавление':'кристаллизация'):(th.direction==='heat'?'парообразование':'конденсация');s=proc+' начинается при '+temp+' °C · Q = '+(th.direction==='heat'?Q:-Q).toFixed(1)+' кДж · завершено '+v.progress+'%';}else if(active==='thBalance'){const c1=aa.c,c2=bb.c,T=(v.mA*c1*v.tA+v.mB*c2*v.tB)/(v.mA*c1+v.mB*c2);const q1=v.mA*c1*(T-v.tA),q2=v.mB*c2*(T-v.tB),who1=q1<0?'отдало':'получило',who2=q2<0?'отдало':'получило';s='Тёплое тело: '+v.tA+' → '+T.toFixed(1)+' °C, '+who1+' '+Math.abs(q1).toFixed(0)+' Дж. Холодное: '+v.tB+' → '+T.toFixed(1)+' °C, '+who2+' '+Math.abs(q2).toFixed(0)+' Дж.';}else if(active==='thBurn'){const q=thFuel[th.fuel].q*1e6*(v.mfuel/1000),Q=q*v.capture/100,dT=Q/(v.mtarget*a.c),end=20+dT;s='Из топлива выделилось '+(q/1000).toFixed(0)+' кДж; телу досталось '+(Q/1000).toFixed(1)+' кДж. Температура тела: 20 → '+end.toFixed(1)+' °C (нагрелось на '+dT.toFixed(1)+' °C).';}else if(active==='thSimpleEta'){const A=v.ein*v.useful/100;s='η = '+v.useful+'% · Aполезн = '+A.toFixed(0)+' Дж · потери = '+(v.ein-A).toFixed(0)+' Дж';}else if(active==='thEngine'){const Qc=Math.min(v.qc,v.qh),A=v.qh-Qc;s='A = '+A.toFixed(0)+' Дж · Q𝚌 = '+Qc.toFixed(0)+' Дж · η = '+(100*A/v.qh).toFixed(1)+'%';}$('#result').textContent=s;};
function drawThermo(w,h){grid(w,h);const x=w*.12,y=h*.25,cx=w*.5;if(active==='thMolecules'){const g=thGas[th.gas],T=values.tMol,n=values.nMol;ctx.strokeStyle='#92978e';ctx.lineWidth=3;ctx.strokeRect(x,y,w*.76,h*.5);for(let i=0;i<n;i++){let t=elapsed*Math.sqrt(T/300)+i*2.4,px=x+18+(Math.sin(t*.8)+1)*w*.36,py=y+18+(Math.sin(t*1.17)+1)*h*.21;ctx.fillStyle=g.col;ctx.beginPath();ctx.arc(px,py,4+T/300,0,6.3);ctx.fill();ctx.strokeStyle=g.col;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(t)*Math.min(22,T/30),py+Math.sin(t)*Math.min(22,T/30));ctx.stroke();}text(g.n+' · '+T+' К',x,35,15,themeColor('--ui-accent-strong','#a94370'),true);text('Чем выше T, тем быстрее движение частиц',x,h*.9,12);return;}if(active==='thGas'||active==='thWork'){const work=active==='thWork',vol=work?values.v0Work+values.dvWork:values.vGas,norm=work?Math.min(1,Math.max(0,(vol-2)/13)):Math.min(1,Math.max(0,(vol-2)/18)),lx=w*.36,rx=w*.64,top=y+20,bot=h*.76,pis=bot-norm*(bot-top-42);ctx.strokeStyle='#879087';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(lx,top);ctx.lineTo(lx,bot);ctx.lineTo(rx,bot);ctx.lineTo(rx,top);ctx.stroke();ctx.fillStyle='#92978e';ctx.fillRect(lx-8,pis-7,rx-lx+16,14);for(let i=0;i<Math.max(5,Math.min(24,Math.round(work?12:5+values.nGas*5)));i++){let px=lx+15+(i*43+elapsed*20)%(rx-lx-30),py=pis+18+(i*31+elapsed*8)%(Math.max(24,bot-pis-28));ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.beginPath();ctx.arc(px,py,work?4:3+values.tGas/300,0,6.3);ctx.fill();if(!work){ctx.strokeStyle=themeColor('--ui-accent-strong','#a94370');ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.min(18,values.tGas/55),py-5);ctx.stroke();}}if(work&&Math.abs(values.dvWork)>.001)drawArrow(rx+18,pis,Math.min(80,20+Math.abs(values.dvWork)*5),0,themeColor('--ui-accent','#d96f9b'),0,-Math.sign(values.dvWork));text('V = '+vol.toFixed(1)+' л',lx,top-12,13,themeColor('--ui-accent-strong','#a94370'),true);text(work?'A = pΔV':'Идеальный газ',x,h*.9,12);return;}if(active==='thFirstLaw'){const q=values.qFirst,a=values.aFirst,d=q-a,bx=w*.42,by=h*.34,bw=w*.2,bh=h*.32;ctx.fillStyle='#edf3dc';ctx.fillRect(bx,by,bw,bh);ctx.strokeStyle='#879087';ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);text('ГАЗ',bx+bw*.32,by+bh*.55,15,themeColor('--ui-accent-strong','#a94370'),true);const qlen=Math.min(100,25+75*Math.abs(q)/5000),alen=Math.min(100,25+75*Math.abs(a)/5000);drawArrow(bx-qlen-8,by+bh*.5,qlen,0,themeColor('--ui-accent-strong','#a94370'),q>=0?1:-1,0);drawArrow(bx+bw+8,by+bh*.5,alen,0,themeColor('--ui-accent','#d96f9b'),a>=0?1:-1,0);text((q>=0?'Тепло внутрь Q = ':'Тепло наружу Q = ')+q+' Дж',x,h*.22,13,'#9a5c12',true);text((a>=0?'Газ совершает работу A = ':'Работа над газом A = ')+a+' Дж',x,h*.76,13,themeColor('--ui-accent','#d96f9b'),true);text(d>0?'Запас энергии газа вырос на '+d+' Дж':d<0?'Запас энергии газа уменьшился на '+Math.abs(d)+' Дж':'Запас энергии не изменился',x,h*.91,13,themeColor('--ui-accent-strong','#a94370'),true);return;}if(active==='thHeating'){let m=thMat[th.mat],d=values.dtHeat,heat=Math.min(1,d/55);const size=Math.min(.34,Math.sqrt(values.mHeat/5)*.34),ow=w*size,oh=h*size,ox=cx-ow/2,oy=h*.5-oh/2;ctx.fillStyle='rgb('+Math.round(220+heat*35)+','+Math.round(230-heat*90)+','+Math.round(240-heat*140)+')';ctx.fillRect(ox,oy,ow,oh);ctx.strokeStyle=m.col;ctx.lineWidth=4;ctx.strokeRect(ox,oy,ow,oh);ctx.fillStyle='#d74b45';ctx.fillRect(w*.72,h*.25,12,h*.45);ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.fillRect(w*.72,h*.25+(.45-heat*.45)*h,12,heat*.45*h);text(m.n+' · ΔT = '+d+' °C',x,35,15,themeColor('--ui-accent-strong','#a94370'),true);text('Q = cmΔT',x,h*.9,13);return;}if(active==='thPhase'){const m=thMat[th.mat],melt=th.phase==='melt',temp=melt?m.tm:m.tb,frac=values.progress/100,px=w*.15,py=h*.5,pw=w*.3,ph=h*.25;ctx.fillStyle='#fbfaf6';ctx.fillRect(px,py,pw,ph);ctx.strokeStyle='#879087';ctx.strokeRect(px,py,pw,ph);const cool=th.direction==='cool',startState=melt?(cool?'liquid':'solid'):(cool?'gas':'liquid'),endState=melt?(cool?'solid':'liquid'):(cool?'liquid':'gas'),total=Math.max(4,Math.min(28,Math.round(4+values.mPhase*4))),converted=Math.round(total*frac);for(let i=0;i<total;i++){const state=i<converted?endState:startState;let xx,yy;if(state==='solid'){xx=px+20+(i%5)*(pw-40)/4;yy=py+ph-20-Math.floor(i/5)*20;}else if(state==='liquid'){xx=px+14+(i*41+elapsed*8)%(pw-28);yy=py+ph*.48+(i*19+elapsed*4)%(ph*.42);}else{xx=px+10+(i*47+elapsed*10)%(pw+40);yy=py-30+(i*31+elapsed*9)%(ph+35);}ctx.fillStyle=m.col;ctx.beginPath();ctx.arc(xx,yy,4,0,6.3);ctx.fill();}text(startState+' → '+endState,px,py+ph+20,11,themeColor('--scene-muted','#885d70'));const gx=w*.57,gy=h*.72,gw=w*.3,gh=h*.4,tMin=m.tm-50,tMax=m.tb+50,energy=[0,m.c*50/1000,m.c*50/1000+m.lam,m.c*50/1000+m.lam+m.c*(m.tb-m.tm)/1000,m.c*50/1000+m.lam+m.c*(m.tb-m.tm)/1000+m.L,m.c*50/1000+m.lam+m.c*(m.tb-m.tm)/1000+m.L+m.c*50/1000],temps=[tMin,m.tm,m.tm,m.tb,m.tb,tMax],eMax=energy[5],pts=energy.map((e,i)=>({x:gx+8+e/eMax*(gw-16),y:gy-8-(temps[i]-tMin)/(tMax-tMin)*(gh-20)}));ctx.strokeStyle='#879087';ctx.beginPath();ctx.moveTo(gx,gy-gh);ctx.lineTo(gx,gy);ctx.lineTo(gx+gw,gy);ctx.stroke();ctx.strokeStyle='#92978e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.stroke();const seg=melt?1:3,start=pts[seg],end=pts[seg+1],markerX=th.direction==='cool'?end.x-frac*(end.x-start.x):start.x+frac*(end.x-start.x);ctx.strokeStyle=m.col;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);ctx.stroke();ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.beginPath();ctx.arc(markerX,start.y,7,0,6.3);ctx.fill();ctx.fillStyle=themeColor('--scene-muted','#885d70');ctx.font='10px Arial Narrow,Arial,sans-serif';ctx.fillText('плавление '+m.tm+'°',gx+2,pts[1].y-7);ctx.fillText('парообразование при 1 атм · '+m.tb+'°C',gx+2,pts[3].y-7);text(m.n+' · '+(melt?'переход при '+m.tm:'переход при '+m.tb)+' °C',x,35,14,themeColor('--ui-accent-strong','#a94370'),true);text(melt?'Q = λm':'Q = Lm',x,h*.9,14,themeColor('--ui-accent-strong','#a94370'),true);return;}if(active==='thBalance'){const aa=thMat[th.matA],bb=thMat[th.matB],T=(values.mA*aa.c*values.tA+values.mB*bb.c*values.tB)/(values.mA*aa.c+values.mB*bb.c),hotFirst=values.tA>=values.tB,left=w*.2,right=w*.8,top=h*.28,bottom=h*.7;ctx.fillStyle='#f0efe8';ctx.fillRect(left,top,right-left,bottom-top);ctx.strokeStyle='#879087';ctx.lineWidth=4;ctx.strokeRect(left,top,right-left,bottom-top);const wa=w*(.12+Math.sqrt(values.mA/5)*.08),wb=w*(.12+Math.sqrt(values.mB/5)*.08),ha=h*.14,hx1=w*.32-wa/2,hx2=w*.59-wb/2,by=h*.50;ctx.fillStyle=aa.col;ctx.fillRect(hx1,by,wa,ha);ctx.fillStyle=bb.col;ctx.fillRect(hx2,by,wb,ha);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(hx1,by,wa,ha);ctx.strokeRect(hx2,by,wb,ha);text(aa.n+' · '+values.tA+' °C',hx1,by-12,12,themeColor('--ui-accent-strong','#a94370'),true);text(bb.n+' · '+values.tB+' °C',hx2,by-12,12,themeColor('--ui-accent-strong','#a94370'),true);const ta=Math.max(0,Math.min(1,values.tA/80)),tb=Math.max(0,Math.min(1,values.tB/80));ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.fillRect(hx1+wa+8,by+ha*(1-ta),8,ha*ta);ctx.strokeStyle='#879087';ctx.strokeRect(hx1+wa+8,by,8,ha);ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.fillRect(hx2+wb+8,by+ha*(1-tb),8,ha*tb);ctx.strokeStyle='#879087';ctx.strokeRect(hx2+wb+8,by,8,ha);const ax=hotFirst?w*.47:w*.53,dir=hotFirst?1:-1;drawArrow(ax,h*.545,60,0,themeColor('--ui-accent-strong','#a94370'),dir,0);text('тепло идёт от тёплого к холодному',w*.22,h*.77,12,'#9a5c12',true);text('В конце оба тела: '+T.toFixed(1)+' °C',w*.22,h*.9,14,themeColor('--ui-accent-strong','#a94370'),true);return;}if(active==='thBurn'){const m=thMat[th.mat],fuel=thFuel[th.fuel],targetW=w*(.18+Math.sqrt(values.mtarget/3)*.16),flameScale=.5+values.mfuel/100;ctx.fillStyle='#d74b45';ctx.fillRect(w*.77,h*.25,12,h*.42);ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.fillRect(w*.77,h*.25+(1-Math.min(1,(20+values.mfuel/values.mtarget*2)/100))*.42*h,12,Math.min(1,(20+values.mfuel/values.mtarget*2)/100)*.42*h);ctx.fillStyle=m.col;ctx.fillRect(cx-targetW/2,h*.59,targetW,h*.16);ctx.strokeStyle=m.col;ctx.lineWidth=3;ctx.strokeRect(cx-targetW/2,h*.59,targetW,h*.16);ctx.fillStyle=themeColor('--ui-accent','#d96f9b');ctx.beginPath();ctx.moveTo(w*.24,h*.57);ctx.lineTo(w*.24-20*flameScale,h*.38);ctx.lineTo(w*.24-5,h*.43);ctx.lineTo(w*.24+12*flameScale,h*.34);ctx.lineTo(w*.24+24*flameScale,h*.53);ctx.fill();text(fuel.n+' горит',w*.08,h*.3,13,'#9a5c12',true);drawArrow(w*.36,h*.5,Math.min(90,25+values.capture*2),0,themeColor('--ui-accent-strong','#a94370'),1,0);text('тепло',w*.36,h*.44,11,'#9a5c12',true);text(m.n+' нагревается',cx-targetW/2,h*.83,13,themeColor('--ui-accent-strong','#a94370'),true);text('Температура: 20 → '+(20+(thFuel[th.fuel].q*1e6*(values.mfuel/1000)*values.capture/100)/(values.mtarget*m.c)).toFixed(1)+' °C',w*.08,h*.92,12,themeColor('--ui-accent-strong','#a94370'),true);return;}if(active==='thSimpleEta'||active==='thEngine'){
 const eng=active==='thEngine',input=eng?values.qh:values.ein;
 const rejected=eng?Math.min(values.qc,input):input*(100-values.useful)/100;
 const useful=input-rejected,eta=100*useful/input;
 const left=w*.08,right=w*.92,top=h*.22,bottom=h*.78;
 const ink=themeColor('--scene-ink','#54283b'),muted=themeColor('--scene-muted','#885d70'),accent=themeColor('--ui-accent-strong','#a94370');
 const rounded=(px,py,pw,ph,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(px,py,pw,ph,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke||ink;ctx.lineWidth=1.5;ctx.stroke();};
 if(!eng){
  text('ЭНЕРГЕТИЧЕСКИЙ БАЛАНС',left,top-18,12,muted,true);
  text('Затраченная энергия: '+input.toFixed(0)+' Дж',left,top+4,13,ink,true);
  const bx=left,by=top+30,bw=right-left,bh=Math.max(22,h*.105),u=bw*useful/input;
  rounded(bx,by,bw,bh,8,'rgba(130,145,135,.10)',muted);
  ctx.save();ctx.beginPath();ctx.roundRect(bx,by,bw,bh,8);ctx.clip();
  ctx.fillStyle=accent;ctx.fillRect(bx,by,u,bh);ctx.fillStyle='#aeb8b3';ctx.fillRect(bx+u,by,bw-u,bh);ctx.restore();
  text('Полезная работа',bx,by+bh+24,12,accent,true);text(useful.toFixed(0)+' Дж',bx,by+bh+43,12,ink,true);
  text('Потери',bx+bw*.68,by+bh+24,12,muted,true);text(rejected.toFixed(0)+' Дж',bx+bw*.68,by+bh+43,12,ink,true);
  const cy=bottom-12;ctx.beginPath();ctx.arc(w*.5,cy,Math.min(38,h*.105),0,Math.PI*2);ctx.fillStyle='rgba(217,111,155,.12)';ctx.fill();ctx.strokeStyle=themeColor('--ui-accent','#d96f9b');ctx.lineWidth=2;ctx.stroke();
  text('η',w*.5-8,cy+7,22,accent,true);text('КПД = '+eta.toFixed(1)+'%',w*.5-55,cy+Math.min(58,h*.16),14,accent,true);
 }else{
  text('ПРИНЦИП РАБОТЫ ТЕПЛОВОЙ МАШИНЫ',left,top-18,12,muted,true);
  const boxY=top+35,boxH=Math.max(66,h*.23),boxW=Math.min(w*.22,132),hotX=left,engineX=w*.5-boxW/2,coldX=right-boxW;
  rounded(hotX,boxY,boxW,boxH,9,'rgba(220,90,65,.13)','#d65b45');
  rounded(engineX,boxY,boxW,boxH,9,'rgba(217,111,155,.12)',accent);
  rounded(coldX,boxY,boxW,boxH,9,'rgba(75,145,190,.13)','#438eb8');
  text('НАГРЕВАТЕЛЬ',hotX+4,boxY+20,10,'#b94a36',true);text('Qₕ = '+input.toFixed(0)+' Дж',hotX+4,boxY+boxH-13,10,ink,true);
  text('МАШИНА',engineX+boxW*.22,boxY+boxH*.48,12,accent,true);text('A = '+useful.toFixed(0)+' Дж',engineX+5,boxY+boxH-13,10,ink,true);
  text('ХОЛОДИЛЬНИК',coldX+3,boxY+20,10,'#367da5',true);text('Q𝚌 = '+rejected.toFixed(0)+' Дж',coldX+4,boxY+boxH-13,10,ink,true);
  const midY=boxY+boxH*.5;
  drawArrow(hotX+boxW+3,midY,Math.max(20,engineX-hotX-boxW-8),0,'#d65b45',1,0);
  drawArrow(engineX+boxW+3,midY,Math.max(20,coldX-engineX-boxW-8),0,'#438eb8',1,0);
  drawArrow(w*.5,boxY+boxH+9,Math.max(22,bottom-boxY-boxH-30),0,accent,0,1);
  text('Полезная работа A = '+useful.toFixed(0)+' Дж',w*.5-92,bottom-2,11,accent,true);
  text('η = A/Qₕ · 100% = '+eta.toFixed(1)+'%',left,bottom+25,14,accent,true);
  text('Qₕ = A + Q𝚌',right-105,bottom+25,12,ink,true);
 }
 }}
$('#params').addEventListener('change',e=>{if(!e.target.matches('input[type=number][data-key]'))return;const input=e.target,n=Number(input.value);if(!input.value.trim()||!Number.isFinite(n)||Math.abs(n)>1e12||(input.min&&n<Number(input.min))){input.value=String(values[input.dataset.key]);input.classList.remove('invalid');}});$('#params').addEventListener('change',e=>{const id=e.target.id, v=e.target.value;if(id==='thMaterial')th.mat=v;if(id==='thMaterialA')th.matA=v;if(id==='thMaterialB')th.matB=v;if(id==='thFuel')th.fuel=v;if(id==='thGasChoice')th.gas=v;if(id==='thPhaseChoice')th.phase=v;if(id==='thDirection')th.direction=v;if(id.startsWith('th'))drawAndUpdate();});


const labHints={
 spring:"При растяжении стрелка силы упругости направлена к исходной длине пружины.",
 friction:"Сравни тягу с μmg: ниже порога трение удерживает тележку, выше порога она начинает разгоняться.",
 buoyancy:"Сравни плотности: при ρтела < ρжидкости тело плавает, при большей плотности тонет.",
 incline:"Сила тяжести mg раскладывается вдоль плоскости и перпендикулярно ей; реакция опоры направлена перпендикулярно поверхности.",
 newton:"Сравни равнодействующую и ускорение: при той же силе более тяжёлая тележка ускоряется слабее.",
 uniform:"За равные промежутки времени тело проходит равные расстояния; наклон графика задаёт скорость.",
 motion:"На графике s(t) и v(t) показаны в собственных масштабах: положение растёт по параболе, скорость — по прямой.",
 freefall:"Сопротивлением воздуха пренебрегаем: высота уменьшается, а скорость падения растёт.",
 circular:"Скорость направлена по касательной, центростремительное ускорение — к центру окружности.",
 projectile:"По горизонтали движение равномерное, по вертикали — равноускоренное; сопротивление воздуха не учитывается.",
 energy:"Без трения сумма кинетической и потенциальной энергий сохраняется.",
 energyPend:"В крайнем положении скорость минимальна, в нижнем — максимальна; полная механическая энергия сохраняется.",
 energyFall:"При падении потенциальная энергия переходит в кинетическую; без сопротивления воздуха их сумма постоянна.",
 collision:"Сравни импульс и кинетическую энергию до и после удара: при неупругом столкновении часть энергии переходит в другие формы.",
 impulse:"Площадь под графиком F(t) равна импульсу силы и изменению импульса тела.",
 oscPend:"Удвоение длины делает период больше; формула периода точна для малых углов.",
 oscSpring:"Увеличение массы удлиняет период, увеличение жёсткости пружины сокращает его.",
 oscHarm:"Амплитуда задаёт крайнее отклонение, а период — время одного полного колебания.",
 oscDamped:"Огибающая показывает спад амплитуды; механическая энергия уходит на преодоление сопротивления.",
 oscRes:"Отклик максимален около собственной частоты системы; затухание ограничивает амплитуду.",
 oscWave:"Изменяй λ и v: частота следует из соотношения v = λf.",
 oscStanding:"Число гармоники задаёт число пучностей; узлы струны остаются неподвижными.",
 oscSound:"Звук — продольная волна: частицы воздуха колеблются вдоль направления распространения.",
 staticsForces:"Равновесие узла требует, чтобы горизонтальные и вертикальные составляющие натяжений уравновешивали друг друга.",
 staticsLever:"У рычага первого рода опора между грузом и усилием; обе силы направлены вниз, а усилие перемещается вместе со своим плечом.",
 staticsBeam:"Балка опирается на две опоры; перемещение груза меняет реакции опор, а масса балки учитывается в равновесии.",
 ohm:"При постоянном сопротивлении ток растёт пропорционально напряжению и уменьшается при росте сопротивления.",
 series:"В последовательной цепи ток одинаков во всех элементах, а напряжения складываются.",
 parallel:"В параллельных ветвях напряжение одинаково; общий ток равен сумме токов ветвей.",
 power:"При фиксированном сопротивлении увеличение напряжения повышает мощность квадратично.",
 heating:"Выделившееся тепло растёт как квадрат силы тока и прямо пропорционально сопротивлению и времени.",
 electroCharges:"Одноимённые заряды отталкиваются, разноимённые притягиваются; расстояние меняет силу взаимодействия.",
 electroField:"Направление поля показывает силу, действующую на положительный пробный заряд.",
 electroVoltage:"Между параллельными пластинами поле направлено от плюса к минусу; при том же U сближение пластин усиливает поле.",
 capacitor:"При той же ёмкости рост напряжения увеличивает заряд линейно, а запас энергии — быстрее.",
 magWire:"Поле вокруг прямого проводника образует окружности; направление задаёт правило правой руки.",
 magCoil:"Внутри катушки поле направлено вдоль оси; северный полюс определяется направлением тока в витках.",
 magAmpere:"Сила Ампера зависит от угла: при параллельных токе и поле она равна нулю.",
 magLorentz:"Сила Лоренца перпендикулярна скорости и магнитному полю; смена знака заряда разворачивает её.",
 magCurrents:"Параллельные токи в одном направлении притягиваются, в противоположных — отталкиваются.",
 indFlux:"Поток максимален, когда поле направлено вдоль нормали к контуру, и равен нулю при поле вдоль плоскости.",
 indFaraday:"ЭДС возникает при изменении магнитного потока; остановка магнита прекращает индукционный сигнал.",
 indLenz:"Индукционный ток создаёт поле, которое противодействует изменению магнитного потока.",
 indTransformer:"В идеальном трансформаторе отношение напряжений равно отношению числа витков.",
 reflection:"Угол отражения отсчитывается от нормали и равен углу падения.",
 optics:"Луч при переходе в более оптически плотную среду отклоняется к нормали; при обратном переходе — от неё.",
 lens:"Для собирающей линзы положение предмета относительно фокуса определяет размер и тип изображения.",
 diverging:"Рассеивающая линза даёт мнимое, прямое и уменьшенное изображение предмета.",
 prism:"Первая призма раскладывает белый свет, вторая перевёрнутая призма собирает цвета обратно в белый луч.",
 mirrors:"Изображение в плоском зеркале мнимое и находится на таком же расстоянии за зеркалом, как предмет перед ним.",
 thMolecules:"Температура связана со средней кинетической энергией частиц; скорости на рисунке условные.",
 thGas:"На графике p(V) при выбранных ν и T уменьшение объёма повышает давление идеального газа.",
 thWork:"При постоянном давлении работа равна pΔV: расширение даёт положительную работу газа, сжатие — отрицательную.",
 thFirstLaw:"Знак важен: полученное тепло увеличивает внутреннюю энергию, работа самого газа уменьшает её.",
 thHeating:"Формула Q=cmΔT применима здесь без фазового перехода и изменения агрегатного состояния.",
 thPhase:"На горизонтальном участке графика температура не меняется, пока энергия идёт на фазовый переход.",
 thBalance:"В теплоизолированной системе сколько тепла отдало горячее тело, столько получил холодный объект.",
 thBurn:"Модель показывает долю энергии топлива, дошедшую до тела; остальные потери уходят в окружающую среду.",
 thSimpleEta:"КПД — доля входной энергии, превратившаяся в полезную работу; остаток показан как потери.",
 thEngine:"Тепловая машина получает Qₕ, отдаёт Q𝚌 холодильнику, а разность превращает в работу."
};
function getLabInsight(){if(active==="friction"){const fmax=values.mu*values.mf*10;return values.pull<=fmax?"Порог трения покоя: "+fmax.toFixed(1)+" Н. Сейчас тяга не превышает его — тележка остаётся на месте.":"Порог трения покоя: "+(values.mu*values.mf*10).toFixed(1)+" Н. Тяга выше порога — тележка разгоняется вправо.";}if(active==="buoyancy")return values.rbody<=values.rho?"ρ тела меньше или равно ρ жидкости: тело плавает, погрузившись частично.":"ρ тела выше ρ жидкости: тело тонет.";if(active==="newton"){const f=values.f1+values.f2+values.f5-values.f3-values.fres-values.f6;return "ΣFₓ = "+f.toFixed(1)+" Н; ускорение "+(f===0?"равно нулю":f>0?"направлено вправо":"направлено влево")+".";}if(active==="collision"){const p=values.m1*values.v1+values.m2*values.v2;return "Суммарный импульс до удара: "+p.toFixed(2)+" кг·м/с. Сравни его с импульсом после столкновения.";}if(active==="staticsLever"){const m=values.mL,l1=values.aL,l2=values.bL;return "Для равновесия рычага нужно усилие "+(m*10*l1/l2).toFixed(1)+" Н; схема зависит от выбранного рода рычага.";}if(active==="staticsBeam"){const RA=10*(values.mB/2+values.mP*(1-values.xP)),RB=10*(values.mB/2+values.mP*values.xP);return "Реакции опор: Rₐ = "+RA.toFixed(1)+" Н и Rᵦ = "+RB.toFixed(1)+" Н. Их сумма равна весу балки и груза.";}if(active==="impulse")return "Импульс силы: "+(values.Fi*values.ti).toFixed(1)+" Н·с; на графике заштрихована площадь F·Δt.";if(active==="thFirstLaw"){const d=values.qFirst-values.aFirst;return "ΔU = Q − A = "+d+" Дж: "+(d>0?"энергия газа увеличилась.":d<0?"энергия газа уменьшилась.":"изменения внутренней энергии нет.");}if(active==="thWork")return values.dvWork>=0?"Поршень движется вверх: газ расширяется, работа газа положительная.":"Поршень движется вниз: газ сжимают, работа газа отрицательная.";if(active==="thEngine"){const qc=Math.min(values.qc,values.qh);return "Тепловой баланс: "+values.qh+" Дж = "+(values.qh-qc).toFixed(0)+" Дж работы + "+qc.toFixed(0)+" Дж холодильнику.";}if(active==="prism")return "После второй перевёрнутой призмы лучи снова собираются в белый свет.";return labHints[active]||"Меняй параметры опыта и следи, как меняется схема.";}
const graphModels=new Set(["uniform","motion","freefall","circular","projectile","impulse","energy","energyPend","energyFall","oscPend","oscSpring","oscHarm","oscDamped","oscRes","oscWave","oscStanding","oscSound","indFaraday","indLenz","thGas","thWork","thHeating","thBalance","thSimpleEta","thEngine"]);
function drawLabGraph(){
 const r=graphCanvas.getBoundingClientRect();if(!r.width||!r.height)return;
 const dpr=Math.min(devicePixelRatio||1,2),gc=graphCtx,gw=r.width,gh=r.height;graphCanvas.width=Math.round(gw*dpr);graphCanvas.height=Math.round(gh*dpr);gc.setTransform(dpr,0,0,dpr,0,0);gc.clearRect(0,0,gw,gh);gc.fillStyle="#fff";gc.fillRect(0,0,gw,gh);
 const p={l:42,r:14,t:24,b:22},pw=gw-p.l-p.r,ph=gh-p.t-p.b;
 gc.strokeStyle="#e8e6df";gc.lineWidth=1;for(let i=0;i<=4;i++){const y=p.t+ph*i/4;gc.beginPath();gc.moveTo(p.l,y);gc.lineTo(gw-p.r,y);gc.stroke();}
 let cfg=null;
 if(active==="uniform"){const tMax=Math.max(1,Math.min(12,75/Math.max(.1,values.vu))),sMax=Math.max(1,values.vu*tMax);cfg={xMax:tMax,xLabel:"t, с",title:"Путь и скорость · у кривых свои шкалы",series:[{name:"s(t)",color:themeColor('--ui-accent-strong','#a94370'),lo:0,hi:sMax,fn:t=>values.vu*t},{name:"v(t)",color:"#ef795d",lo:0,hi:Math.max(1,values.vu),fn:()=>values.vu}]};}
 else if(active==="motion"){const tMax=Math.max(1,Math.min(12,(-values.v0+Math.sqrt(values.v0**2+2*values.a*45))/Math.max(values.a,.01))),sMax=Math.max(1,values.v0*tMax+.5*values.a*tMax*tMax),vMax=Math.max(1,values.v0+values.a*tMax);cfg={xMax:tMax,xLabel:"t, с",title:"Путь и скорость · у кривых свои шкалы",series:[{name:"s(t)",color:themeColor('--ui-accent-strong','#a94370'),lo:0,hi:sMax,fn:t=>values.v0*t+.5*values.a*t*t},{name:"v(t)",color:"#ef795d",lo:0,hi:vMax,fn:t=>values.v0+values.a*t}]};}
 else if(active==="freefall"){const tMax=Math.sqrt(2*values.hf/10);cfg={xMax:tMax,xLabel:"t, с",title:"Высота и скорость · у кривых свои шкалы",series:[{name:"h(t)",color:themeColor('--ui-accent-strong','#a94370'),lo:0,hi:values.hf,fn:t=>values.hf-.5*10*t*t},{name:"v(t)",color:"#ef795d",lo:0,hi:10*tMax,fn:t=>10*t}]};}
 else if(active==="projectile"){const vy=values.vp*Math.sin(values.angle*Math.PI/180),vx=values.vp*Math.cos(values.angle*Math.PI/180),tMax=(vy+Math.sqrt(vy*vy+20*values.h0))/10,xMax=Math.max(1,vx*tMax),yMax=Math.max(values.h0,values.h0+vy*vy/20,1);cfg={xMax:tMax,xLabel:"t, с",title:"Координаты тела",series:[{name:"x(t)",color:themeColor('--ui-accent-strong','#a94370'),lo:0,hi:xMax,fn:t=>vx*t},{name:"y(t)",color:"#ef795d",lo:0,hi:yMax,fn:t=>Math.max(0,values.h0+vy*t-5*t*t)}]};}
 else if(active==="circular"){const T=2*Math.PI*values.r/values.vc;cfg={xMax:T,xLabel:"t, с",title:"Угол и скорость · у кривых свои шкалы",series:[{name:"θ(t)",color:themeColor('--ui-accent-strong','#a94370'),lo:0,hi:2*Math.PI,fn:t=>values.vc/values.r*t},{name:"v",color:"#ef795d",lo:0,hi:Math.max(1,values.vc),fn:()=>values.vc}]};}
 else if(active==="impulse"){const tMax=Math.max(1,values.ti*1.5);cfg={xMax:tMax,xLabel:"t, с",title:"Импульс равен площади под графиком F(t)",series:[{name:"F(t)",color:"#ef795d",lo:0,hi:Math.max(1,values.Fi*1.2),fn:t=>t<=values.ti?values.Fi:0}],fillIndex:0,fillTo:0};}
 else if(["energy","energyFall","energyPend"].includes(active)){const g=10,m=values.m,h0=values.h;let xMax,T=0,L=12,theta0=Math.acos(Math.max(-1,Math.min(1,1-h0/L)));if(active==="energyFall")xMax=Math.sqrt(2*h0/g);else if(active==="energy") {const hp=Math.min(h0,L*.95),a=g*hp/L;xMax=Math.sqrt(2*L/a);}else{const c=1+theta0**2/16+11*theta0**4/3072+173*theta0**6/737280;T=2*Math.PI*Math.sqrt(L/g)*c;xMax=T*2;}const total=m*g*h0;let ep,ek;if(active==="energyFall") {ep=t=>m*g*(h0-.5*g*t*t);ek=t=>m*g*.5*g*t*t;}else if(active==="energy"){const hp=Math.min(h0,L*.95),a=g*hp/L;ep=t=>m*g*Math.max(0,hp-Math.min(L,.5*a*t*t)/L*hp);ek=t=>total-ep(t);}else {ep=t=>m*g*(L*(1-Math.cos(theta0*Math.cos(2*Math.PI*t/T))));ek=t=>Math.max(0,total-ep(t));}cfg={xMax,xLabel:"t, с",title:"Обмен энергией во времени",series:[{name:"Eп",color:"#e08a32",lo:0,hi:total,fn:ep},{name:"Eк",color:themeColor('--ui-accent-strong','#a94370'),lo:0,hi:total,fn:ek}]};}
 else if(active.startsWith("osc")){let T,A,beta=0;if(active==="oscPend"){T=2*Math.PI*Math.sqrt(values.lp/10);A=values.lp*Math.sin(values.ap*Math.PI/180);}else if(active==="oscSpring"){T=2*Math.PI*Math.sqrt(values.ms/values.ks);A=values.xs;}else if(active==="oscHarm"){T=values.Th;A=values.Ah;}else if(active==="oscDamped"){T=values.Td;A=values.Ad;beta=values.bd;}else if(active==="oscRes"){T=2*Math.PI/values.wr;A=Math.min(1.5,values.Fr/Math.max(.1,Math.sqrt((4-values.wr**2)**2+(2*values.br*values.wr)**2)));}else if(active==="oscWave"){T=values.lw/values.vw;A=values.Aw;}else if(active==="oscStanding"){T=2*values.Ls/(values.ns*values.vst);A=values.As;}else{T=1/values.Fs;A=.5;}if(["oscWave","oscStanding","oscSound"].includes(active)){const wave=active==="oscWave",standing=active==="oscStanding",lambda=wave?values.lw:standing?2*values.Ls/values.ns:values.Vs/values.Fs,xMax=standing?values.Ls:2*lambda;cfg={xMax,xLabel:"x, м",title:standing?"Стоячая волна: узлы и пучности":"Форма продольной/бегущей волны",series:[{name:"y(x)",color:themeColor('--ui-accent-strong','#a94370'),lo:-Math.max(.1,standing?2*A:A),hi:Math.max(.1,standing?2*A:A),fn:x=>standing?2*A*Math.sin(values.ns*Math.PI*x/values.Ls)*Math.cos(2*Math.PI*elapsed/T):A*Math.sin(2*Math.PI*x/lambda-2*Math.PI*elapsed/T)}]};}else{const xMax=2*T;cfg={xMax,xLabel:"t, с",title:active==="oscRes"?"Вынужденный отклик системы":"Смещение при колебаниях",series:[{name:"x(t)",color:themeColor('--ui-accent-strong','#a94370'),lo:-Math.max(.1,A),hi:Math.max(.1,A),fn:t=>A*Math.exp(-beta*t)*Math.cos(2*Math.PI*t/T)}]};}}
 else if(active==="indFaraday"||active==="indLenz"){const N=values.Nind,a=values.aind/100,R=values.Rind,B0=.2,xMax=4;cfg={xMax,xLabel:"t, с",title:"Индукционная ЭДС при движении магнита",series:[{name:"ε(t)",color:"#ef795d",lo:-Math.max(.01,N*Math.abs(values.vind)*B0),hi:Math.max(.01,N*Math.abs(values.vind)*B0),fn:t=>{const z=Math.max(-.2,Math.min(.2,values.zind/100+values.vind*t)),phi0=B0*Math.PI*a*a,den=1+z*z/(a*a),dPhidz=-3*z*phi0/(a*a*Math.pow(den,2.5));return -N*dPhidz*values.vind;}}]};}
 else if(active==="thGas"){const v=values.vGas,n=values.nGas,T=values.tGas,x0=Math.max(.5,v*.25),x1=v*2.5,p1=n*8.314*T/x0;cfg={xMin:x0,xMax:x1,xLabel:"V, л",title:"Изотерма идеального газа · pV = νRT",series:[{name:"p(V)",color:themeColor('--ui-accent-strong','#a94370'),lo:0,hi:p1*1.08,fn:x=>n*8.314*T/x}]};}
 else if(active==="thWork"){const v0=values.v0Work,v1=v0+values.dvWork,lo=Math.min(v0,v1),hiV=Math.max(v0,v1),pad=Math.max(.5,(hiV-lo)*.18),x0=Math.max(0,lo-pad),x1=hiV+pad,top=Math.max(1,values.pWork*1.15);cfg={xMin:x0,xMax:x1,xLabel:"V, л",title:"Работа газа — площадь pΔV",series:[{name:"p = const",color:"#ef795d",lo:0,hi:top,fn:()=>values.pWork}],strokeRange:[lo,hiV],fillRange:[lo,hiV],fillIndex:0,fillTo:0};}
 else if(active==="thHeating"){const m=values.mHeat,dt=values.dtHeat,c=thMat[th.mat].c,q=m*c*dt;cfg={xMax:Math.max(1,q/1000),xLabel:"Q, кДж",title:"Нагревание без фазового перехода",series:[{name:"T(Q)",color:"#ef795d",lo:20,hi:20+dt,fn:x=>20+x*1000/(m*c)}]};}
 else if(active==="thBalance"){const aa=thMat[th.matA],bb=thMat[th.matB],T=(values.mA*aa.c*values.tA+values.mB*bb.c*values.tB)/(values.mA*aa.c+values.mB*bb.c),q1=Math.abs(values.mA*aa.c*(T-values.tA)),q2=Math.abs(values.mB*bb.c*(T-values.tB)),max=Math.max(1,q1,q2);cfg={bars:[["Тепло отдано",q1,"#e08a32"],["Тепло получено",q2,themeColor('--ui-accent-strong','#a94370')]],max:max*1.15};}
 else if(active==="thSimpleEta"){const input=values.ein,use=input*values.useful/100;cfg={bars:[["Полезная энергия",use,themeColor('--ui-accent-strong','#a94370')],["Потери",input-use,"#ef795d"]],max:input*1.15};}
 else if(active==="thEngine"){const qh=values.qh,qc=Math.min(qh,values.qc),work=qh-qc;cfg={bars:[["Работа A",work,themeColor('--ui-accent-strong','#a94370')],["Тепло холодильнику Q𝚌",qc,"#ef795d"]],max:qh*1.15};}
 if(!cfg)return;
 gc.fillStyle=themeColor('--scene-muted','#885d70');gc.font="600 10px Arial Narrow,Arial,sans-serif";gc.fillText(cfg.title||"",p.l,p.t-8);
 if(cfg.bars){const rowH=Math.min(24,(ph-14)/cfg.bars.length);cfg.bars.forEach((b,i)=>{const y=p.t+10+i*(rowH+8),bw=pw*Math.max(0,b[1])/cfg.max;gc.fillStyle="#f0efe8";gc.fillRect(p.l,y,pw,rowH);gc.fillStyle=b[2];gc.fillRect(p.l,y,bw,rowH);gc.fillStyle="#20242b";gc.font="10px Arial Narrow,Arial,sans-serif";gc.fillText(b[0]+" · "+b[1].toFixed(0)+(active==="thSimpleEta"||active==="thEngine"?" Дж":" Дж"),p.l+4,y+rowH-6);});gc.fillStyle=themeColor('--scene-muted','#885d70');gc.font="10px Arial Narrow,Arial,sans-serif";gc.fillText(cfg.xLabel||"",gw-42,gh-4);return;}
 const x0=cfg.offsetX||0;
 cfg.series.forEach((ser,si)=>{const vals=[],domainMin=cfg.xMin||0,domain=cfg.xMax-domainMin;for(let i=0;i<=100;i++){const xx=domainMin+domain*i/100;vals.push(ser.fn(xx));}const lo=ser.lo!==undefined?ser.lo:Math.min(...vals),hi=ser.hi!==undefined?ser.hi:Math.max(...vals),range=Math.max(1e-9,hi-lo),py=v=>p.t+ph-(v-lo)/range*ph,px=x=>p.l+((x-domainMin)/domain)*pw;
 if(cfg.fillIndex===si){const fillStart=cfg.fillRange?cfg.fillRange[0]:domainMin,fillEnd=cfg.fillRange?cfg.fillRange[1]:cfg.xMax,fillSpan=fillEnd-fillStart,baseline=py(Math.min(hi,Math.max(lo,cfg.fillTo||0)));gc.fillStyle=ser.color+"22";gc.beginPath();gc.moveTo(px(fillStart),baseline);for(let i=0;i<=100;i++){const xx=fillStart+fillSpan*i/100;gc.lineTo(px(xx),py(ser.fn(xx)));}gc.lineTo(px(fillEnd),baseline);gc.closePath();gc.fill();}
 const strokeStart=cfg.strokeRange?cfg.strokeRange[0]:domainMin,strokeEnd=cfg.strokeRange?cfg.strokeRange[1]:cfg.xMax,strokeSpan=strokeEnd-strokeStart;gc.strokeStyle=ser.color;gc.lineWidth=2;gc.beginPath();for(let i=0;i<=100;i++){const xx=strokeStart+strokeSpan*i/100,y=py(ser.fn(xx));if(i===0)gc.moveTo(px(xx),y);else gc.lineTo(px(xx),y);}gc.stroke();if(active==="thWork"&&si===0&&values.dvWork!==0){const ex=px(values.v0Work+values.dvWork),ey=py(values.pWork),dir=Math.sign(values.dvWork);gc.fillStyle=ser.color;gc.beginPath();gc.moveTo(ex,ey);gc.lineTo(ex-dir*8,ey-4);gc.lineTo(ex-dir*8,ey+4);gc.closePath();gc.fill();}gc.fillStyle=ser.color;gc.font="10px Arial Narrow,Arial,sans-serif";gc.fillText(ser.name,p.l+si*76,p.t+10);});
 gc.strokeStyle="#92978e";gc.lineWidth=1;gc.beginPath();gc.moveTo(p.l,p.t+ph);gc.lineTo(gw-p.r,p.t+ph);gc.stroke();gc.fillStyle=themeColor('--scene-muted','#885d70');gc.font="10px Arial Narrow,Arial,sans-serif";gc.fillText(cfg.series.length>1?"у кривых свои шкалы":cfg.series[0].name,p.l,12);gc.fillText(cfg.xLabel||"",gw-p.r-28,gh-4);
 if(cfg.xLabel==="t, с"&&cfg.xMax>0){const t=active==="indFaraday"||active==="indLenz"?elapsed%cfg.xMax:elapsed%cfg.xMax,x=p.l+(t/cfg.xMax)*pw;gc.strokeStyle="#e08a32";gc.setLineDash([4,3]);gc.beginPath();gc.moveTo(x,p.t);gc.lineTo(x,p.t+ph);gc.stroke();gc.setLineDash([]);}
}
const baseDrawForLab=draw;draw=function(){baseDrawForLab();if(active&&graphModels.has(active)){$('#graphCanvas').classList.remove('hidden');drawLabGraph();}};
const baseResultsForLab=updateResults;updateResults=function(){baseResultsForLab();const note=$('#modelInsight');if(note)note.textContent=getLabInsight();};

$('#areas').addEventListener('click',e=>{const b=e.target.closest('[data-area]');if(b)showArea(b.dataset.area)});$('#params').addEventListener('click',e=>{const add=e.target.closest('#circuitAddPart'),remove=e.target.closest('[data-circuit-remove]'),toggle=e.target.closest('[data-circuit-toggle]');if(add&&active==='circuitBuilder'){if(circuitBuilderState.parts.length<8){const type=$('#circuitPartType').value;circuitBuilderState.parts.push({id:circuitBuilderState.nextId++,type,mode:type==='voltmeter'?'parallel':'series'});circuitRenderParts();drawAndUpdate();}}const switchToggle=e.target.closest('#circuitSwitchToggle');if(switchToggle&&active==='circuitBuilder'){circuitBuilderState.switchOpen=!circuitBuilderState.switchOpen;circuitRenderParts();drawAndUpdate();}if(remove&&active==='circuitBuilder'){circuitBuilderState.parts.splice(Number(remove.dataset.circuitRemove),1);circuitRenderParts();drawAndUpdate();}const pt=e.target.closest('[data-pulley-type]');if(pt&&active==='simpleMachines'&&machineMode==='pulley'){pulleyType=pt.dataset.pulleyType;$('#params').querySelectorAll('[data-pulley-type]').forEach(b=>b.classList.toggle('active',b===pt));drawAndUpdate();}});
$('#params').addEventListener('change',e=>{if(active==='circuitBuilder'&&e.target.matches('[data-circuit-mode]')){const i=Number(e.target.dataset.circuitMode);if(circuitBuilderState.parts[i]){circuitBuilderState.parts[i].mode=e.target.value;drawAndUpdate();}}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mechanicsSubsections [data-subsection]');if(b){e.preventDefault();e.stopPropagation();showSubsection(b.dataset.subsection);}},true);$('#modelGrid').addEventListener('click',e=>{const b=e.target.closest('[data-model]');if(b)openModel(b.dataset.model)});$('#backAreas').onclick=()=>{$('#models').classList.add('hidden');$('#areas').scrollIntoView({behavior:'smooth'})};$('#timeScrub').addEventListener('input',e=>{elapsed=Number(e.target.value);paused=true;$('#play').textContent='Продолжить';trailPoints=[];lastTrailTime=-1;$('#clock').textContent=elapsed.toFixed(2)+' с';$('#timeScrubValue').textContent=elapsed.toFixed(2)+' с';drawAndUpdate()});$('#params').addEventListener('change',e=>{if(e.target.id==='collisionMode'){collisionMode=e.target.value;elapsed=0;drawAndUpdate();}});$('#params').addEventListener('input',e=>{const input=e.target;if(!input.matches('input[data-key]'))return;const key=input.dataset.key,raw=input.value.trim();if(!raw||raw==='-'||raw==='.'||raw==='-,')return;let n=Number(raw.replace(',','.'));if(!Number.isFinite(n)||Math.abs(n)>1e12){input.classList.add('invalid');return;}const numberInput=$('#params').querySelector('input[type=number][data-key="'+key+'"]'),range=$('#params').querySelector('input[type=range][data-key="'+key+'"]');if(numberInput&&numberInput.min&&n<Number(numberInput.min)){input.classList.add('invalid');return;}if(input.type==='range'){n=Number(input.value);input.value=String(n);}input.classList.remove('invalid');if(numberInput)numberInput.classList.remove('invalid');values[key]=n;if(input.type==='number'){if(range)syncRangeToValue(range,n,numberInput);}else if(numberInput)numberInput.value=String(n);resetParamDynamics();const param=catalog[active].params.find(p=>p.key===key);$('#val-'+key).textContent=formatParamValue(n)+(param.unit?' '+param.unit:'');drawAndUpdate()});$('#close').onclick=close;$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))close()});$('#play').onclick=()=>{paused=!paused;$('#play').textContent=paused?'Продолжить':'Пауза'};$('#trailToggle').onclick=()=>{trailOn=!trailOn;trailPoints=[];lastTrailTime=-1;$('#trailToggle').textContent=trailOn?'След: ВКЛ':'След: ВЫКЛ';$('#trailToggle').classList.toggle('active',trailOn);drawAndUpdate()};$('#reset').onclick=()=>{elapsed=0;trailPoints=[];lastTrailTime=-1;frictionVel=0;frictionPos=0;newtonVel=0;newtonPos=0;paused=prefersReducedMotion;if(active==='collision'){collisionMode='elastic';const select=$('#collisionMode');if(select)select.value='elastic';}catalog[active].params.forEach(p=>{values[p.key]=p.val;const range=$('#params').querySelector('input[type=range][data-key="'+p.key+'"]'),num=$('#params').querySelector('input[type=number][data-key="'+p.key+'"]');if(range){range.min=range.dataset.initialMin||p.min;range.max=range.dataset.initialMax||p.max;range.step=range.dataset.sliderStep||p.step||'any';range.value=String(range.step==='1'?Math.round(p.val):p.val);}if(num){num.value=p.val;num.classList.remove('invalid');}$('#val-'+p.key).textContent=formatParamValue(p.val)+(p.unit?' '+p.unit:'');});$('#play').textContent=paused?'Продолжить':'Пауза';drawAndUpdate()};window.addEventListener('resize',()=>{if(active){fitCanvas();drawAndUpdate()}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)close()});
// Landing decorative cart animation is CSS-based; lab render loops are separate and only run while a model is open.

// LABEGE thermodynamics visual refresh: realistic samples + paired Celsius/Kelvin instruments.
function thermoLabText(s,x,y,size,color,weight){ctx.save();ctx.fillStyle=color||"#34443c";ctx.font=(weight||600)+" "+size+"px Arial,sans-serif";ctx.fillText(s,x,y);ctx.restore();}
function thermoLabBg(H){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#f7f8f5");g.addColorStop(.72,"#e8eee8");g.addColorStop(1,"#cbd4cb");ctx.fillStyle=g;ctx.fillRect(0,0,960,H);ctx.strokeStyle="rgba(104,126,112,.09)";for(let x=0;x<960;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(960,y);ctx.stroke();}const b=ctx.createLinearGradient(0,H*.78,0,H);b.addColorStop(0,"#d4ddd4");b.addColorStop(1,"#b7c3b9");ctx.fillStyle=b;ctx.fillRect(0,H*.78,960,H*.22);ctx.strokeStyle="#9eada1";ctx.beginPath();ctx.moveTo(0,H*.78);ctx.lineTo(960,H*.78);ctx.stroke();}
function thermoLabShadow(x,y,rx,ry){ctx.save();ctx.fillStyle="rgba(39,53,45,.18)";ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.restore();}
function thermoLabRound(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
function thermoLabHotplate(x,y,w){thermoLabShadow(x+w/2,y+22,w*.56,12);const g=ctx.createLinearGradient(x,y,x,y+34);g.addColorStop(0,"#68756d");g.addColorStop(.45,"#303a35");g.addColorStop(1,"#111a16");thermoLabRound(x,y,w,30,7,g,"#202a24");ctx.strokeStyle="#ed9871";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x+w/2,y+7,w*.3,5,0,0,Math.PI*2);ctx.stroke();const glow=ctx.createRadialGradient(x+w/2,y+7,2,x+w/2,y+7,w*.38);glow.addColorStop(0,"rgba(255,176,91,.55)");glow.addColorStop(1,"rgba(239,121,93,0)");ctx.fillStyle=glow;ctx.fillRect(x,y-10,w,25);}
function thermoLabBeaker(x,y,w,h,mat,hot,frac){thermoLabShadow(x+w/2,y+h+5,w*.55,10);ctx.beginPath();ctx.moveTo(x+13,y);ctx.lineTo(x+13,y+h-20);ctx.quadraticCurveTo(x+13,y+h,x+w/2,y+h);ctx.quadraticCurveTo(x+w-13,y+h,x+w-13,y+h-20);ctx.lineTo(x+w-13,y);ctx.closePath();const glass=ctx.createLinearGradient(x,0,x+w,0);glass.addColorStop(0,"rgba(149,184,190,.18)");glass.addColorStop(.22,"rgba(255,255,255,.7)");glass.addColorStop(.55,"rgba(188,220,224,.13)");glass.addColorStop(1,"rgba(255,255,255,.55)");ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle="#8ca7a9";ctx.lineWidth=3;ctx.stroke();const phaseEvap=active==="thPhase"&&th.phase==="vaporize";const level=y+h*(.57+(phaseEvap?(th.direction==="heat"?frac*.25:-frac*.25):0));ctx.save();ctx.beginPath();ctx.moveTo(x+17,y+5);ctx.lineTo(x+17,y+h-21);ctx.quadraticCurveTo(x+17,y+h-4,x+w/2,y+h-4);ctx.quadraticCurveTo(x+w-17,y+h-4,x+w-17,y+h-21);ctx.lineTo(x+w-17,y+5);ctx.closePath();ctx.clip();const liq=ctx.createLinearGradient(0,level,0,y+h);liq.addColorStop(0,mat==="ethanol"?"rgba(194,192,220,.28)":"rgba(103,179,211,.62)");liq.addColorStop(1,mat==="ethanol"?"rgba(160,166,200,.22)":"rgba(52,125,170,.62)");ctx.fillStyle=liq;ctx.fillRect(x+16,level,w-32,h);ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+17,level+2);ctx.quadraticCurveTo(x+w/2,level-5,x+w-17,level+2);ctx.stroke();for(let i=0;i<Math.round(3+frac*7);i++){const bx=x+25+(i*37+elapsed*9)%(w-50),by=y+h-24-((elapsed*(hot?19:8)+i*31)%(h*.35));ctx.beginPath();ctx.arc(bx,by,2+i%3,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,.65)";ctx.fill();}ctx.restore();ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x+w/2,y+2,w/2-9,7,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="#8ca2a1";ctx.lineWidth=1;for(let i=0;i<6;i++){const yy=y+27+i*22;ctx.beginPath();ctx.moveTo(x+w-23,yy);ctx.lineTo(x+w-15-(i%2?0:7),yy);ctx.stroke();}ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+24,y+18);ctx.lineTo(x+24,y+h-27);ctx.stroke();}
function thermoLabIce(x,y,s,variant=0){const g=ctx.createLinearGradient(x,y,x+s,y+s);g.addColorStop(0,"rgba(255,255,255,.98)");g.addColorStop(.28,"rgba(220,246,255,.92)");g.addColorStop(.7,"rgba(132,199,225,.78)");g.addColorStop(1,"rgba(73,145,180,.82)");ctx.save();ctx.beginPath();ctx.moveTo(x+s*.12,y+s*.08);ctx.lineTo(x+s*.76,y);ctx.lineTo(x+s,y+s*.24);ctx.lineTo(x+s*.88,y+s*.82);ctx.lineTo(x+s*.3,y+s);ctx.lineTo(x,y+s*.58);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=1.8;ctx.stroke();ctx.beginPath();ctx.moveTo(x+s*.12,y+s*.08);ctx.lineTo(x+s*.42,y+s*.42);ctx.lineTo(x+s*.76,y);ctx.moveTo(x+s*.42,y+s*.42);ctx.lineTo(x+s*.3,y+s);ctx.strokeStyle="rgba(255,255,255,.7)";ctx.lineWidth=1.2;ctx.stroke();ctx.beginPath();ctx.ellipse(x+s*.36,y+s*.26,s*.12,s*.05,-.5,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,.55)";ctx.fill();ctx.restore();}
function thermoLabMetal(x,y,w,h,mat,hot){thermoLabShadow(x+w/2,y+h+5,w*.58,11);const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,hot?"#f1bd8b":"#edf0ef");g.addColorStop(.22,mat==="iron"?"#687781":"#aab5ba");g.addColorStop(.52,hot?"#a85b3c":"#66747d");g.addColorStop(.8,hot?"#e6a16c":"#d4dadd");g.addColorStop(1,hot?"#754337":"#52616a");thermoLabRound(x,y,w,h,8,g,"#53616a");ctx.strokeStyle="rgba(255,255,255,.6)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+12,y+7);ctx.lineTo(x+w-18,y+7);ctx.stroke();if(hot){const glow=ctx.createRadialGradient(x+w/2,y+h/2,2,x+w/2,y+h/2,w*.65);glow.addColorStop(0,"rgba(255,178,103,.32)");glow.addColorStop(1,"rgba(239,121,93,0)");ctx.fillStyle=glow;ctx.fillRect(x-25,y-25,w+50,h+50);}}
function thermoLabCrucible(x,y,w,mat,frac){thermoLabShadow(x+w/2,y+132,w*.6,10);const g=ctx.createLinearGradient(x,y,x+w,y+125);g.addColorStop(0,"#68746d");g.addColorStop(.5,"#29342f");g.addColorStop(1,"#111a16");ctx.beginPath();ctx.moveTo(x+8,y);ctx.lineTo(x+23,y+112);ctx.quadraticCurveTo(x+w/2,y+142,x+w-23,y+112);ctx.lineTo(x+w-8,y);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="#202a25";ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.ellipse(x+w/2,y+5,w/2-7,10,0,0,Math.PI*2);ctx.fillStyle="#101816";ctx.fill();ctx.strokeStyle="#89958c";ctx.lineWidth=3;ctx.stroke();const molten=ctx.createLinearGradient(0,y,0,y+35);molten.addColorStop(0,"#fff0ad");molten.addColorStop(.35,mat==="iron"?"#ff8738":"#ffad4b");molten.addColorStop(1,"#a83e23");ctx.beginPath();ctx.ellipse(x+w/2,y+10,w*.39,6,0,0,Math.PI*2);ctx.fillStyle=molten;ctx.fill();for(let i=0;i<4;i++){const xx=x+24+(i*37+elapsed*12)%(w-48),yy=y-8-((elapsed*13+i*19)%32);ctx.beginPath();ctx.arc(xx,yy,2,0,Math.PI*2);ctx.fillStyle="rgba(255,218,156,.7)";ctx.fill();}}
function thermoLabSteam(x,y){ctx.save();ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=3;for(let i=0;i<4;i++){ctx.beginPath();for(let j=0;j<=12;j++){const xx=x+(i-1.5)*13+Math.sin(j*.55+elapsed+i)*5,yy=y-j*5-(elapsed*8%18);if(!j)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);}ctx.stroke();}ctx.restore();}
function thermoLabFlame(x,y,w,h){
  const base=y+h*.92,glow=ctx.createRadialGradient(x+w/2,base-5,2,x+w/2,base-5,w*.55);
  glow.addColorStop(0,"rgba(69,174,255,.32)");glow.addColorStop(1,"rgba(69,174,255,0)");
  ctx.fillStyle=glow;ctx.fillRect(x-w*.08,y-h*.08,w*1.16,h*1.16);
  // Compact blue burner jets. The beaker is drawn afterwards, so the flame stays outside it.
  for(let i=0;i<5;i++){
    const xx=x+w*(.16+i*.17),pulse=1+Math.sin(elapsed*8+i*1.4)*.08,hh=h*(.68+(i%2)*.08)*pulse,ww=w*.075;
    ctx.beginPath();ctx.moveTo(xx-ww/2,base);ctx.quadraticCurveTo(xx-ww*.7,base-hh*.35,xx,base-hh);ctx.quadraticCurveTo(xx+ww*.7,base-hh*.35,xx+ww/2,base);ctx.closePath();
    const outer=ctx.createLinearGradient(0,base-hh,0,base);outer.addColorStop(0,"rgba(133,218,255,.96)");outer.addColorStop(.55,"rgba(39,142,224,.9)");outer.addColorStop(1,"rgba(18,73,145,.7)");ctx.fillStyle=outer;ctx.fill();
    ctx.beginPath();ctx.moveTo(xx-ww*.16,base);ctx.quadraticCurveTo(xx-ww*.25,base-hh*.3,xx,base-hh*.72);ctx.quadraticCurveTo(xx+ww*.25,base-hh*.3,xx+ww*.16,base);ctx.closePath();
    const core=ctx.createLinearGradient(0,base-hh*.72,0,base);core.addColorStop(0,"rgba(255,255,255,.98)");core.addColorStop(1,"rgba(125,215,255,.78)");ctx.fillStyle=core;ctx.fill();
  }
}
function thermoLabSample(x,y,mat,hot,isPhase,frac,massKg=1){
  const metal=mat==="aluminum"||mat==="iron",massScale=Math.max(.55,Math.min(1.75,Math.sqrt(Math.max(.05,massKg))));
  if(metal){
    const bw=174*massScale,bh=88*massScale,bx=x+95-bw/2,by=y+154-bh/2;
    if(isPhase&&(th.phase==="melt"||th.phase==="vaporize"))thermoLabCrucible(x+95-92*massScale,y+42,185*massScale,mat,frac);
    else thermoLabMetal(bx,by,bw,bh,mat,hot);
  }else{
    const bw=150*massScale,bh=190*massScale,bx=x+95-bw/2,by=y+25+(190-bh);
    thermoLabBeaker(bx,by,bw,bh,mat,hot,frac);
    if(isPhase&&th.phase==="melt"&&(mat==="water"||mat==="ethanol")){
      const solidPart=th.direction==="heat"?1-frac:frac;
      const count=Math.max(0,Math.round(solidPart*(2+massScale*5)));
      for(let i=0;i<count;i++){const col=i%3,row=Math.floor(i/3);thermoLabIce(bx+28+col*(bw-66)/2,by+bh-75-row*24,Math.min(31,bw*.2),i);}
    }
    if(isPhase&&th.phase==="vaporize")thermoLabSteam(bx+bw/2,by-12);
  }
  thermoLabText(thMat[mat].n+" · "+massKg.toFixed(1)+" кг",x+12,y+246,18,"#34443c",700);
}
function thermoLabThermometer(x,y,label,value,unit,min,max){
  const top=y+20,bottom=y+174,cx=x+30;thermoLabShadow(cx,bottom+24,22,7);
  const glass=ctx.createLinearGradient(x+12,0,x+48,0);glass.addColorStop(0,"rgba(255,255,255,.96)");glass.addColorStop(.48,"rgba(203,222,224,.76)");glass.addColorStop(1,"rgba(255,255,255,.96)");
  thermoLabRound(x+16,top,28,bottom-top,14,glass,"#9baeb0");ctx.beginPath();ctx.arc(cx,bottom+1,19,0,Math.PI*2);ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle="#9baeb0";ctx.lineWidth=2;ctx.stroke();
  const r=Math.max(0,Math.min(1,(value-min)/(max-min||1))),ly=bottom-r*(bottom-top-12),red=ctx.createLinearGradient(x+24,0,x+39,0);red.addColorStop(0,"#a83c36");red.addColorStop(.5,"#ed6c58");red.addColorStop(1,"#a83c36");thermoLabRound(cx-5,ly,10,bottom-ly+8,5,red,null);ctx.beginPath();ctx.arc(cx,bottom+1,11,0,Math.PI*2);ctx.fillStyle="#df5d4d";ctx.fill();
  for(let i=0;i<=6;i++){const yy=top+8+i*(bottom-top-16)/6;ctx.strokeStyle="#53635d";ctx.lineWidth=i%2===0?2:1;ctx.beginPath();ctx.moveTo(x+45,yy);ctx.lineTo(x+(i%2===0?56:52),yy);ctx.stroke();}
  thermoLabText(label,x-4,y,13,"#394840",700);thermoLabText(unit,x+1,y+15,10,"#738078",700);thermoLabRound(x-10,bottom+29,82,30,6,"#29342f","#111b17");thermoLabText(value.toFixed(unit==="K"?2:1),x-4,bottom+49,12,"#f6f7ed",700);
}
function drawThermoLabScene(w,h){
  const scale=canvas.width/960,H=canvas.height/scale;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.scale(scale,scale);thermoLabBg(H);
  thermoLabText("ТЕРМОДИНАМИЧЕСКАЯ ЛАБОРАТОРИЯ",28,34,13,"#76847b",700);
  thermoLabText(active==="thHeating"?"НАГРЕВАНИЕ ОБРАЗЦА":active==="thPhase"?"ФАЗОВЫЙ ПЕРЕХОД":active==="thBalance"?"ТЕПЛОВОЕ РАВНОВЕСИЕ":"НАГРЕВАНИЕ ИСТОЧНИКОМ ТЕПЛА",28,61,19,themeColor('--scene-ink','#54283b'),700);
  let mat=th.mat||"water",m=thMat[mat],frac=active==="thPhase"?values.progress/100:Math.min(1,values.dtHeat/55),temp=20;
  if(active==="thHeating")temp=20+values.dtHeat;
  else if(active==="thPhase")temp=th.phase==="melt"?m.tm:m.tb;
  else if(active==="thBalance"){const a=thMat[th.matA],b=thMat[th.matB];temp=(values.mA*a.c*values.tA+values.mB*b.c*values.tB)/(values.mA*a.c+values.mB*b.c);}
  else if(active==="thBurn")temp=20+(thFuel[th.fuel].q*1e6*(values.mfuel/1000)*values.capture/100)/(values.mtarget*m.c);
  if(active==="thBalance"){
    thermoLabText(thMat[th.matA].n+" · "+values.tA+" °C",105,H*.24,15,"#a45b35",700);thermoLabText(thMat[th.matB].n+" · "+values.tB+" °C",430,H*.24,15,"#4f8198",700);
    thermoLabSample(95,H*.28,th.matA,false,false,.3,values.mA);thermoLabSample(420,H*.28,th.matB,false,false,.3,values.mB);
    ctx.strokeStyle="#d18a45";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(300,H*.55);ctx.lineTo(410,H*.55);ctx.stroke();ctx.beginPath();ctx.moveTo(400,H*.535);ctx.lineTo(410,H*.55);ctx.lineTo(400,H*.565);ctx.stroke();
    thermoLabText("ТЕПЛО ПЕРЕХОДИТ К ХОЛОДНОМУ ТЕЛУ",180,H*.74,12,"#805b3b",700);thermoLabText("Общая температура после равновесия",710,H*.20,11,themeColor('--scene-muted','#885d70'),700);
  }else{
    if(active==="thBurn"){thermoLabFlame(335,H*.69-52,120,34);thermoLabHotplate(270,H*.69,230);}else thermoLabHotplate(270,H*.69,230);
    const sampleMass=active==="thHeating"?values.mHeat:active==="thPhase"?values.mPhase:active==="thBurn"?values.mtarget:1;
    thermoLabSample(290,H*.69-215,mat,active==="thHeating"||active==="thBurn",active==="thPhase",frac,sampleMass);
    if(active==="thHeating")thermoLabText("Начальная температура: 20 °C",260,H*.88,13,"#65736b",600);
    if(active==="thPhase"){const name=th.phase==="melt"?(th.direction==="heat"?"Плавление":"Кристаллизация"):(th.direction==="heat"?"Парообразование":"Конденсация");thermoLabText(name+" · "+temp.toFixed(1)+" °C",260,H*.88,14,"#65736b",700);}
    if(active==="thBurn")thermoLabText("Источник: "+thFuel[th.fuel].n+" · передача тепла: "+values.capture+"%",230,H*.91,12,"#65736b",600);
  }
  const kelvin=temp+273.15,ty=Math.max(84,Math.min(H*.25,145));
  let cMin=0,cMax=100;
  if(mat==="ethanol"){cMin=-120;cMax=120;}else if(mat==="aluminum"){cMin=0;cMax=750;}else if(mat==="iron"){cMin=0;cMax=1700;}
  if(active==="thPhase"){cMin=Math.min(cMin,temp-25);cMax=Math.max(cMax,temp+25);}
  if(active==="thBalance"){cMin=0;cMax=100;}
  if(active==="thBurn"){cMin=0;cMax=Math.max(100,Math.ceil(temp/100)*100);}
  const kMin=cMin+273.15,kMax=cMax+273.15;
  thermoLabThermometer(760,ty,"ЦЕЛЬСИЙ",temp,"°C",cMin,cMax);thermoLabThermometer(860,ty,"КЕЛЬВИН",kelvin,"K",kMin,kMax);
  if(active==="thHeating"){thermoLabText("ΔT = +"+values.dtHeat.toFixed(1)+" °C",748,H*.865,11,themeColor('--scene-muted','#885d70'),700);thermoLabText("ΔT = +"+values.dtHeat.toFixed(1)+" K",852,H*.865,11,themeColor('--scene-muted','#885d70'),700);thermoLabText("Одинаковый шаг шкалы: 1 K = 1 °C",750,H*.89,10,"#6b7971",600);}
  ctx.restore();
}
const thermoDrawOriginalRealistic = drawThermo;
drawThermo=function(w,h){if(active==="thHeating"||active==="thPhase"||active==="thBalance"||active==="thBurn"){drawThermoLabScene(w,h);return;}thermoDrawOriginalRealistic(w,h);};
const thermoResultsOriginalRealistic = updateResults;
updateResults=function(){thermoResultsOriginalRealistic();if(!active)return;const v=values;
  if(active==="thHeating"){const a=thMat[th.mat],q=a.c*v.mHeat*v.dtHeat,t=20+v.dtHeat;$("#result").textContent="Q = "+q.toFixed(0)+" Дж · c("+a.n+") = "+a.c+" Дж/(кг·°C) · Tкон = "+t.toFixed(1)+" °C = "+(t+273.15).toFixed(2)+" K.";}
  else if(active==="thPhase"){const a=thMat[th.mat],melt=th.phase==="melt",t=melt?a.tm:a.tb,L=melt?a.lam:a.L,q=v.mPhase*L*v.progress/100,p=melt?(th.direction==="heat"?"плавление":"кристаллизация"):(th.direction==="heat"?"парообразование":"конденсация");$("#result").textContent=p+" · T = "+t.toFixed(1)+" °C = "+(t+273.15).toFixed(2)+" K · Q = "+q.toFixed(1)+" кДж · завершено "+v.progress+"%.";}
  else if(active==="thBalance"){const a=thMat[th.matA],b=thMat[th.matB],t=(v.mA*a.c*v.tA+v.mB*b.c*v.tB)/(v.mA*a.c+v.mB*b.c),q1=v.mA*a.c*(t-v.tA),q2=v.mB*b.c*(t-v.tB);$("#result").textContent="Tравн = "+t.toFixed(2)+" °C = "+(t+273.15).toFixed(2)+" K · "+a.n+": "+(q1<0?"отдано ":"получено ")+Math.abs(q1).toFixed(0)+" Дж · "+b.n+": "+(q2<0?"отдано ":"получено ")+Math.abs(q2).toFixed(0)+" Дж.";}
  else if(active==="thBurn"){const a=thMat[th.mat],q=thFuel[th.fuel].q*1e6*(v.mfuel/1000),received=q*v.capture/100,t=20+received/(v.mtarget*a.c);$("#result").textContent="Выделено "+(q/1000).toFixed(1)+" кДж · телу передано "+(received/1000).toFixed(1)+" кДж · Tрасч = "+t.toFixed(1)+" °C = "+(t+273.15).toFixed(2)+" K. Упрощённый расчёт без фазовых переходов.";}
};

// Molecular-kinetic laboratory: persistent 3D particle simulation with elastic collisions.
let thermoMktSim={key:"",particles:[],last:0,temp:300,count:0};
function thermoMktReset(key,count,temp){
  let seed=81237;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const particles=[];
  for(let i=0;i<count;i++){
    const theta=rnd()*Math.PI*2,phi=Math.acos(2*rnd()-1),speed=.19+rnd()*.12;
    particles.push({x:.12+rnd()*.76,y:.12+rnd()*.76,z:.12+rnd()*.76,
      vx:Math.cos(theta)*Math.sin(phi)*speed,vy:Math.sin(theta)*Math.sin(phi)*speed,vz:Math.cos(phi)*speed,
      trail:[],angle:rnd()*Math.PI*2,tilt:(rnd()-.5)*.8,spin:(rnd()-.5)*1.8});
  }
  thermoMktSim={key,particles,last:elapsed,temp,count};
}
function thermoMktUpdate(key,count,temp,dt){
  if(thermoMktSim.key!==key||thermoMktSim.count!==count)thermoMktReset(key,count,temp);
  const sim=thermoMktSim,ratio=Math.sqrt(Math.max(1,temp)/Math.max(1,sim.temp));
  if(Math.abs(ratio-1)>.0001){for(const p of sim.particles){p.vx*=ratio;p.vy*=ratio;p.vz*=ratio;}sim.temp=temp;}
  const steps=Math.max(1,Math.min(4,Math.ceil(dt/.0125))),step=Math.min(.0125,dt/steps);
  for(let k=0;k<steps;k++){
    const ps=sim.particles;
    for(const p of ps){
      p.x+=p.vx*step*3.1;p.y+=p.vy*step*3.1;p.z+=p.vz*step*3.1;p.angle+=p.spin*step;p.tilt+=Math.sin(p.angle*.7)*step*.12;
      for(const axis of ["x","y","z"]){if(p[axis]<.055){p[axis]=.055;p["v"+axis]=Math.abs(p["v"+axis]);}else if(p[axis]>.945){p[axis]=.945;p["v"+axis]=-Math.abs(p["v"+axis]);}}
    }
    // Equal-mass elastic collisions: exchange normal components along the line of centres.
    for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
      const a=ps[i],b=ps[j],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d2=dx*dx+dy*dy+dz*dz,min=.105;
      if(d2<min*min&&d2>.000001){
        const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,nz=dz/d,rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+(b.vz-a.vz)*nz;
        if(rv<0){a.vx+=rv*nx;a.vy+=rv*ny;a.vz+=rv*nz;b.vx-=rv*nx;b.vy-=rv*ny;b.vz-=rv*nz;}
        const push=(min-d)*.51;a.x-=nx*push;a.y-=ny*push;a.z-=nz*push;b.x+=nx*push;b.y+=ny*push;b.z+=nz*push;
      }
    }
  }
  sim.last=elapsed;
  return sim.particles;
}
function thermoMktProject(x,y,w,h,p){
  const depth=w*.24;
  return {x:x+p.x*w+p.z*depth*.62,y:y+p.y*h-p.z*depth*.42,z:p.z};
}
function thermoMktSphere3D(x,y,r,color,depth){
  const shade=ctx.createRadialGradient(x-r*.36,y-r*.42,r*.05,x,y,r*1.1);
  shade.addColorStop(0,"#ffffff");shade.addColorStop(.18,color);shade.addColorStop(.72,color);shade.addColorStop(1,"#24343b");
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=shade;ctx.fill();
  ctx.strokeStyle="rgba(25,49,58,.28)";ctx.lineWidth=.8;ctx.stroke();
  ctx.beginPath();ctx.ellipse(x-r*.28,y-r*.35,r*.24,r*.12,-.45,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,.82)";ctx.fill();
}
function thermoMktDrawCube(x,y,w,h,depth){
  const dx=depth*.62,dy=-depth*.42;
  // Floor, side and rear planes give a clear perspective volume.
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.lineTo(x+w+dx,y+dy);ctx.lineTo(x+w,y);ctx.closePath();
  const top=ctx.createLinearGradient(x,y+dy,x+w,y);top.addColorStop(0,"rgba(210,231,236,.36)");top.addColorStop(1,"rgba(128,168,181,.18)");ctx.fillStyle=top;ctx.fill();
  ctx.beginPath();ctx.moveTo(x+w,y);ctx.lineTo(x+w+dx,y+dy);ctx.lineTo(x+w+dx,y+h+dy);ctx.lineTo(x+w,y+h);ctx.closePath();
  const side=ctx.createLinearGradient(x+w,y,x+w+dx,y);side.addColorStop(0,"rgba(128,164,177,.13)");side.addColorStop(1,"rgba(89,131,147,.3)");ctx.fillStyle=side;ctx.fill();
  ctx.fillStyle="rgba(212,234,239,.16)";ctx.fillRect(x,y,w,h);
  ctx.strokeStyle="#6e8992";ctx.lineWidth=2.2;
  const lines=[[x,y,x+w,y],[x,y,x,y+h],[x+w,y,x+w,y+h],[x,y+h,x+w,y+h],
    [x,y,x+dx,y+dy],[x+w,y,x+w+dx,y+dy],[x+w,y+h,x+w+dx,y+h+dy],
    [x+dx,y+dy,x+w+dx,y+dy],[x+w+dx,y+dy,x+w+dx,y+h+dy],[x+w+dx,y+h+dy,x+w,y+h]];
  for(const l of lines){ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(l[2],l[3]);ctx.stroke();}
  ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+9,y+8);ctx.lineTo(x+9,y+h-10);ctx.stroke();
}
function thermoMktBond(x1,y1,x2,y2,r){
  ctx.save();ctx.lineCap="round";
  ctx.strokeStyle="rgba(48,65,68,.72)";ctx.lineWidth=Math.max(2,r*.48);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.62)";ctx.lineWidth=Math.max(1,r*.14);
  ctx.beginPath();ctx.moveTo(x1,y1-r*.12);ctx.lineTo(x2,y2-r*.12);ctx.stroke();ctx.restore();
}
function thermoMktAtom(x,y,r,color){
  const g=ctx.createRadialGradient(x-r*.38,y-r*.42,r*.04,x,y,r*1.08);
  g.addColorStop(0,"#ffffff");g.addColorStop(.2,color);g.addColorStop(.72,color);g.addColorStop(1,"#26383c");
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle="rgba(31,48,53,.42)";ctx.lineWidth=.8;ctx.stroke();
  ctx.beginPath();ctx.ellipse(x-r*.28,y-r*.34,r*.23,r*.12,-.45,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,.86)";ctx.fill();
}
function thermoMktDrawMolecule(p,q,gasKey){
  const r=4.8+q.z*2.0,ang=p.angle||0,tilt=p.tilt||0;
  const dx=Math.cos(ang)*r*1.48,dy=Math.sin(ang)*r*1.05+tilt*r*.45;
  let atoms;
  if(gasKey==="helium") atoms=[{x:0,y:0,r:r*.92,c:"#e6a23c"}];
  else if(gasKey==="co2") atoms=[{x:-dx,y:-dy*.45,r:r*.83,c:"#d95e56"},{x:0,y:0,r:r*.72,c:"#606e73"},{x:dx,y:dy*.45,r:r*.83,c:"#d95e56"}];
  else {
    const oxygen=(Math.abs(Math.sin((p.x*91+p.y*47)))>.58);
    const atomColor=oxygen?"#df655b":"#547fbd";
    atoms=[{x:-dx*.72,y:-dy*.72,r:r*.78,c:atomColor},{x:dx*.72,y:dy*.72,r:r*.78,c:atomColor}];
  }
  for(let i=0;i<atoms.length-1;i++)thermoMktBond(q.x+atoms[i].x,q.y+atoms[i].y,q.x+atoms[i+1].x,q.y+atoms[i+1].y,r);
  for(const a of atoms)thermoMktAtom(q.x+a.x,q.y+a.y,a.r,a.c);
}
function thermoMktDrawParticles(particles,x,y,w,h,depth,color,gasKey){
  const sorted=particles.map(p=>({p,q:thermoMktProject(x,y,w,h,p)})).sort((a,b)=>a.q.z-b.q.z);
  for(const o of sorted)thermoMktDrawMolecule(o.p,o.q,gasKey||"air");
}
function thermoMktDrawPiston(x,y,w,h,depth,volume,particles,temp,gasKey){
  const vol=Math.max(.08,Math.min(1,(volume-2)/18)),pistonY=y+h*(1-vol);
  const dx=depth*.62,dy=-depth*.42;
  // Cylinder body with transparent front and visible rear rim.
  ctx.save();
  ctx.beginPath();ctx.moveTo(x,y+8);ctx.lineTo(x,y+h-10);ctx.quadraticCurveTo(x+w/2,y+h+depth*.12,x+w,y+h-10);ctx.lineTo(x+w,y+8);ctx.strokeStyle="#718c96";ctx.lineWidth=3;ctx.stroke();
  const body=ctx.createLinearGradient(x,0,x+w,0);body.addColorStop(0,"rgba(113,158,174,.22)");body.addColorStop(.18,"rgba(255,255,255,.42)");body.addColorStop(.78,"rgba(174,209,218,.12)");body.addColorStop(1,"rgba(79,125,144,.3)");
  ctx.fillStyle=body;ctx.fill();
  ctx.beginPath();ctx.rect(x+9,pistonY+7,w-18,y+h-pistonY-18);ctx.clip();
  const pts=particles.map(p=>({p,q:{x:x+14+p.x*(w-28)+p.z*depth*.35,y:pistonY+10+p.y*(y+h-pistonY-28),z:p.z}})).sort((a,b)=>a.p.z-b.p.z);
  for(const o of pts)thermoMktDrawMolecule(o.p,o.q,gasKey||"air");
  ctx.restore();
  // Machined piston, rod and cap.
  const metal=ctx.createLinearGradient(x,0,x+w,0);metal.addColorStop(0,"#35434a");metal.addColorStop(.18,"#f1f5f2");metal.addColorStop(.48,"#7c8e91");metal.addColorStop(.78,"#e7eeeb");metal.addColorStop(1,"#35434a");
  ctx.fillStyle=metal;ctx.fillRect(x+w*.46,y-35,w*.08,pistonY-y+35);
  thermoLabRound(x-8,pistonY-8,w+16,16,5,metal,"#42565d");
  thermoLabRound(x+w*.32,y-42,w*.36,12,5,metal,"#42565d");
  ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+12,y+10);ctx.lineTo(x+12,y+h-16);ctx.stroke();
  return {pistonY,volume};
}
function drawThermoMKT(w,h){
  const scale=canvas.width/960,H=canvas.height/scale;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.scale(scale,scale);thermoLabBg(H);
  const gas=thGas[th.gas]||thGas.air;
  if(active==="thMolecules"){
    const T=values.tMol,n=values.nMol,key="molecules:"+th.gas+":"+n;
    const dt=thermoMktSim.key===key?Math.max(0,Math.min(.05,elapsed-thermoMktSim.last)):.016;
    const particles=thermoMktUpdate(key,n,T,dt);
    thermoLabText("МОЛЕКУЛЯРНО-КИНЕТИЧЕСКАЯ МОДЕЛЬ",30,34,13,"#76847b",700);
    thermoLabText("ДВИЖЕНИЕ И СТОЛКНОВЕНИЯ МОЛЕКУЛ",30,65,21,themeColor('--scene-ink','#54283b'),700);
    thermoLabText(gas.n+"  ·  T = "+T+" K",34,105,15,themeColor('--scene-muted','#885d70'),700);
    const bx=195,by=165,bw=455,bh=300,dep=122;
    thermoMktDrawCube(bx,by,bw,bh,dep);
    thermoMktDrawParticles(particles,bx,by,bw,bh,dep,gas.col,th.gas);
    // Repaint front glass edges over particles.
    ctx.strokeStyle="rgba(255,255,255,.82)";ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);
    thermoLabText("УПРУГИЕ СТОЛКНОВЕНИЯ",205,by+bh+55,12,"#718078",700);
    thermoLabText("Средняя кинетическая энергия  ⟨Eₖ⟩ = 3kT / 2",205,by+bh+82,13,"#34443c",600);
    thermoLabText("Повышение T увеличивает скорости частиц",205,by+bh+108,13,themeColor('--scene-muted','#885d70'),600);
    thermoLabRound(700,190,210,220,12,"rgba(255,255,255,.7)","#a9b8b0");
    thermoLabText("ПАРАМЕТРЫ ГАЗА",720,220,12,"#76847b",700);
    thermoLabText("T",720,260,14,themeColor('--scene-muted','#885d70'),600);thermoLabText(T+" K",810,260,19,themeColor('--scene-ink','#54283b'),700);
    thermoLabText("Частиц",720,300,14,themeColor('--scene-muted','#885d70'),600);thermoLabText(String(n),810,300,19,themeColor('--scene-ink','#54283b'),700);
    thermoLabText("Скорость",720,340,14,themeColor('--scene-muted','#885d70'),600);thermoLabText((Math.sqrt(T/300)).toFixed(2)+" ×",810,340,19,themeColor('--scene-ink','#54283b'),700);
    thermoLabText("Средняя энергия",720,380,12,themeColor('--scene-muted','#885d70'),600);thermoLabText((T/300).toFixed(2)+" ×",810,405,19,themeColor('--scene-ink','#54283b'),700);
    ctx.restore();return;
  }
  if(active==="thGas"||active==="thWork"||active==="thFirstLaw"){
    const work=active==="thWork",first=active==="thFirstLaw";
    const volume=work?Math.max(2,Math.min(20,values.v0Work+values.dvWork)):first?Math.max(2,Math.min(20,10+values.aFirst/700)):values.vGas;
    const temp=first?Math.max(80,300+(values.qFirst-values.aFirst)/(1.5*8.314)):work?300:values.tGas;
    const count=first?16:work?16:Math.max(6,Math.min(24,Math.round(values.nGas*7)));
    const key=active+":"+th.gas+":"+count;
    const dt=thermoMktSim.key===key?Math.max(0,Math.min(.05,elapsed-thermoMktSim.last)):.016;
    const particles=thermoMktUpdate(key,count,temp,dt);
    const bx=work?355:first?355:355,by=185,bw=245,bh=340,dep=90;
    const unitParticles=particles;
    const box=thermoMktDrawPiston(bx,by,bw,bh,dep,volume,unitParticles,temp,th.gas);
    thermoLabText(first?"ПЕРВЫЙ ЗАКОН ТЕРМОДИНАМИКИ":work?"РАБОТА ГАЗА":"ИДЕАЛЬНЫЙ ГАЗ",30,38,14,"#76847b",700);
    thermoLabText(first?"ИЗМЕНЕНИЕ ВНУТРЕННЕЙ ЭНЕРГИИ":work?"РАСШИРЕНИЕ И СЖАТИЕ":"ДАВЛЕНИЕ И ТЕМПЕРАТУРА",30,70,21,themeColor('--scene-ink','#54283b'),700);
    if(!work&&!first){
      const p=values.nGas*8.314*values.tGas/(values.vGas/1000)/1000;
      thermoLabText("Количество вещества ν = "+values.nGas.toFixed(1)+" моль",42,135,15,themeColor('--scene-muted','#885d70'),600);
      thermoLabText("Температура T = "+values.tGas+" K",42,170,15,themeColor('--scene-muted','#885d70'),600);
      thermoLabText("Объём V = "+values.vGas.toFixed(1)+" л",42,205,15,themeColor('--scene-muted','#885d70'),600);
      thermoLabText("Давление p = "+p.toFixed(1)+" кПа",42,240,18,themeColor('--scene-ink','#54283b'),700);
    }else if(work){
      thermoLabText("p = "+values.pWork+" кПа  ·  ΔV = "+values.dvWork.toFixed(1)+" л",42,145,16,themeColor('--scene-muted','#885d70'),600);
      thermoLabText("A = pΔV = "+(values.pWork*values.dvWork).toFixed(1)+" Дж",42,185,20,themeColor('--scene-ink','#54283b'),700);
      thermoLabText(values.dvWork>=0?"Газ расширяется и совершает работу":"Газ сжимается; работа газа отрицательна",42,225,13,themeColor('--scene-muted','#885d70'),600);
      drawArrow(650,box.pistonY,Math.min(80,20+Math.abs(values.dvWork)*9),0,"#c77b4b",0,-Math.sign(values.dvWork||1));
    }else{
      const d=values.qFirst-values.aFirst;
      thermoLabText("Q = "+values.qFirst+" Дж",42,145,17,"#b27635",700);
      thermoLabText("A = "+values.aFirst+" Дж",42,185,17,"#c66d58",700);
      thermoLabText("ΔU = Q − A = "+d+" Дж",42,235,20,themeColor('--scene-ink','#54283b'),700);
      thermoLabText("Для 1 моль одноатомного газа: ΔU = 3RΔT / 2",42,275,13,themeColor('--scene-muted','#885d70'),600);
      thermoLabText("Tмод = "+temp.toFixed(1)+" K",42,310,16,themeColor('--scene-muted','#885d70'),700);
    }
    thermoLabText("Частицы движутся хаотично и сталкиваются",300,by+bh+85,13,themeColor('--scene-muted','#885d70'),600);
    ctx.restore();return;
  }
  ctx.restore();
}
const thermoDrawMKTPrevious=drawThermo;
drawThermo=function(w,h){if(active==="thMolecules"||active==="thGas"||active==="thWork"||active==="thFirstLaw"){drawThermoMKT(w,h);return;}thermoDrawMKTPrevious(w,h);};



// LABEGE curriculum expansion: additional school-level models and the dedicated atomic/nuclear area.
const addLab=(id,title,sub,desc,params,formula,explain,kind)=>catalog[id]={area:kind==='nuclear'?'nuclear':kind,tag:(kind==='nuclear'?'АТОМНАЯ И ЯДЕРНАЯ ФИЗИКА':kind==='optics'?'ОПТИКА':kind==='thermo'?'ТЕРМОДИНАМИКА':kind==='electricity'?'ЭЛЕКТРОДИНАМИКА':'МЕХАНИКА')+' · '+sub,title,desc,params,formula,explain};
addLab('density','Плотность вещества','ВЗАИМОДЕЙСТВИЕ ТЕЛ','Сравни массу и объём разных образцов.',[{key:'md',label:'Масса m',min:.1,max:20,step:.1,val:5,unit:'кг'},{key:'vd',label:'Объём V',min:.1,max:10,step:.1,val:2,unit:'л'}],'ρ = m / V','Переводи литры в кубические метры при расчёте плотности.','mechanics');
addLab('pressureSolid','Давление твёрдых тел и жидкостей','ДАВЛЕНИЕ','Переключай опыт: твёрдое тело на опоре или давление жидкости в сосуде.',[{key:'fp',label:'Сила давления F',min:10,max:1000,step:10,val:200,unit:'Н'},{key:'sp',label:'Площадь опоры S',min:1,max:100,step:1,val:20,unit:'см²'},{key:'rh',label:'Плотность жидкости ρ',min:500,max:1400,step:10,val:1000,unit:'кг/м³'},{key:'hh',label:'Глубина h',min:.1,max:10,step:.1,val:2,unit:'м'}],'p = F/S  ·  p = ρgh','В твёрдом теле давление определяется силой и площадью контакта. В жидкости гидростатическое давление увеличивается с глубиной и плотностью. Принято g = 10 м/с².','mechanics');
addLab('hydrostatic','Давление жидкости','ДАВЛЕНИЕ','Измени глубину и плотность жидкости.',[{key:'rh',label:'Плотность ρ',min:500,max:1400,step:10,val:1000,unit:'кг/м³'},{key:'hh',label:'Глубина h',min:.1,max:10,step:.1,val:2,unit:'м'}],'p = ρgh','Гидростатическое давление растёт с глубиной. Принято g = 10 м/с².','mechanics');
addLab('pascal','Закон Паскаля — гидравлический пресс','ДАВЛЕНИЕ','Сравни силы на поршнях разной площади.',[{key:'fSmall',label:'Сила F₁',min:1,max:500,step:1,val:100,unit:'Н'},{key:'sSmall',label:'Площадь S₁',min:1,max:50,step:1,val:5,unit:'см²'},{key:'sLarge',label:'Площадь S₂',min:5,max:200,step:1,val:50,unit:'см²'}],'F₁/S₁ = F₂/S₂','В идеальном гидравлическом прессе давление одинаково в обоих поршнях.','mechanics');
addLab('workPower','Механическая работа и мощность','РАБОТА И МОЩНОСТЬ','Измени силу, путь и время подъёма груза.',[{key:'fw',label:'Сила F',min:1,max:500,step:1,val:100,unit:'Н'},{key:'sw',label:'Путь s',min:.1,max:20,step:.1,val:3,unit:'м'},{key:'tw',label:'Время t',min:.1,max:20,step:.1,val:2,unit:'с'}],'A = Fs · P = A/t','Сила направлена вдоль перемещения.','mechanics');
addLab('heatTransfer','Теплопередача','ТЕПЛООБМЕН','Изучи три способа передачи тепла в отдельных режимах.',[{key:'dtH',label:'Разность температур ΔT',min:1,max:100,step:1,val:40,unit:'°C'},{key:'areaH',label:'Площадь поверхности S',min:.1,max:5,step:.1,val:1,unit:'м²'},{key:'timeH',label:'Время процесса t',min:1,max:60,step:1,val:20,unit:'с'}],'Q ∝ ΔT · S · t','Поток тепла направлен от более нагретой области к менее нагретой. Выбери способ передачи тепла в переключателе под сценой.','thermo');
addLab('humidity','Влажность воздуха','ТЕПЛООБМЕН','Сравни фактическое и максимально возможное содержание водяного пара.',[{key:'rhoV',label:'Фактическая плотность пара',min:1,max:30,step:.1,val:10,unit:'г/м³'},{key:'rhoMax',label:'Плотность насыщенного пара',min:2,max:40,step:.1,val:20,unit:'г/м³'}],'φ = ρ / ρнас · 100%','Относительная влажность показывает, насколько воздух близок к насыщению.','thermo');
addLab('soundMedium','Звук в разных средах','КОЛЕБАНИЯ И ВОЛНЫ','Выбери скорость звука в среде и частоту.',[{key:'fSound',label:'Частота f',min:100,max:2000,step:10,val:440,unit:'Гц'},{key:'vSound',label:'Скорость v',min:300,max:6000,step:10,val:343,unit:'м/с'}],'λ = v/f','Частота источника не меняется при переходе звука в другую среду, а длина волны меняется.','mechanics');
addLab('eye','Глаз и зрение','ГЕОМЕТРИЧЕСКАЯ ОПТИКА','Измени расстояние до предмета и фокусное расстояние хрусталика.',[{key:'doEye',label:'Расстояние до предмета',min:15,max:200,step:1,val:60,unit:'см'},{key:'fEye',label:'Фокусное расстояние',min:1,max:10,step:.1,val:2.3,unit:'см'}],'1/F = 1/d + 1/f','Модель тонкой линзы: изображение на сетчатке должно быть действительным и перевёрнутым.','optics');
addLab('opticalDevices','Оптические приборы','ГЕОМЕТРИЧЕСКАЯ ОПТИКА','Сравни увеличение лупы и простого микроскопа.',[{key:'fLens',label:'Фокусное расстояние',min:1,max:20,step:.5,val:5,unit:'см'},{key:'dObj',label:'Расстояние до предмета',min:1,max:40,step:.5,val:4,unit:'см'}],'Γ ≈ 25 см / f','Для лупы используется приближённое увеличение при наблюдении расслабленным глазом.','optics');
addLab('interference','Интерференция света','ВОЛНОВАЯ ОПТИКА','Измени длину волны и разность хода.',[{key:'lambdaI',label:'Длина волны λ',min:400,max:700,step:5,val:550,unit:'нм'},{key:'pathI',label:'Разность хода Δ',min:0,max:3000,step:10,val:1100,unit:'нм'}],'Δ = kλ — максимум · Δ = (k+½)λ — минимум','Устойчивая интерференционная картина возникает при наложении когерентных волн.','optics');
addLab('diffraction','Дифракция света','ВОЛНОВАЯ ОПТИКА','Сравни длину волны с шириной щели.',[{key:'lambdaD',label:'Длина волны λ',min:400,max:700,step:5,val:550,unit:'нм'},{key:'slitD',label:'Ширина щели a',min:.1,max:5,step:.1,val:1,unit:'мкм'}],'sin θ ≈ λ/a','Дифракция заметна, когда размер препятствия или отверстия сравним с длиной волны.','optics');
// Atomic and nuclear physics: a separate top-level area with four focused subsections.

addLab('circuitBuilder','Конструктор электрических цепей','ПОСТОЯННЫЙ ТОК','Собери цепь из источника, проводников и приборов. Меняй соединение и измеряй ток, напряжение и сопротивление.',[{key:'Uc',label:'Напряжение источника U',min:1,max:24,step:1,val:9,unit:'В'}],'I = U/R · P = UI','Амперметр включают последовательно, вольтметр — параллельно участку цепи.','electricity');
electricGroups.dc.models.unshift('circuitBuilder');
let circuitBuilderState={parts:[],switchOpen:false,nextId:1};
const circuitPartInfo={lamp:{name:'Лампа',symbol:'Л',r:50},resistor:{name:'Резистор',symbol:'R',r:100},motor:{name:'Электродвигатель',symbol:'М',r:30},ammeter:{name:'Амперметр',symbol:'A',r:0},voltmeter:{name:'Вольтметр',symbol:'V',r:Infinity}};
const circuitBuilderControls=()=>'<div class="circuit-builder-controls"><div class="circuit-builder-toolbar"><label class="circuit-field">Добавить элемент<select id="circuitPartType" class="collision-select"><option value="ammeter">Амперметр</option><option value="voltmeter">Вольтметр</option><option value="resistor">Резистор</option><option value="lamp">Лампа</option><option value="motor">Электродвигатель</option></select></label><button type="button" id="circuitAddPart" class="circuit-add">＋ Добавить в цепь</button></div><button type="button" id="circuitSwitchToggle" class="circuit-switch-toggle">Разомкнуть ключ</button><div id="circuitPartList" class="circuit-part-list"></div><p class="circuit-hint">Для каждого добавленного прибора выбери подключение отдельно. Амперметр обычно включают последовательно, вольтметр — параллельно участку.</p></div>';
const circuitRenderParts=()=>{const list=document.getElementById('circuitPartList');if(!list)return;list.innerHTML=circuitBuilderState.parts.map((p,i)=>'<div class="circuit-part-row"><span class="circuit-part-name"><b>'+circuitPartInfo[p.type].symbol+'</b>'+circuitPartInfo[p.type].name+'</span><label class="circuit-part-mode">Подключение<select data-circuit-mode="'+i+'" class="collision-select"><option value="series" '+(p.mode==='series'?'selected':'')+'>Последовательно</option><option value="parallel" '+(p.mode==='parallel'?'selected':'')+'>Параллельно</option></select></label><button type="button" data-circuit-remove="'+i+'" aria-label="Убрать элемент">×</button></div>').join('');const toggle=document.getElementById('circuitSwitchToggle');if(toggle){toggle.textContent=circuitBuilderState.switchOpen?'Замкнуть ключ':'Разомкнуть ключ';toggle.classList.toggle('is-open',circuitBuilderState.switchOpen);}};
const circuitEquivalent=()=>{const parts=circuitBuilderState.parts,series=parts.filter(p=>p.mode==='series'&&Number.isFinite(circuitPartInfo[p.type].r)&&circuitPartInfo[p.type].r>0).reduce((s,p)=>s+circuitPartInfo[p.type].r,0),parallel=parts.filter(p=>p.mode==='parallel'&&Number.isFinite(circuitPartInfo[p.type].r)&&circuitPartInfo[p.type].r>0).map(p=>circuitPartInfo[p.type].r);const Rp=parallel.length?1/parallel.reduce((s,r)=>s+1/r,0):0,R=series+(parallel.length?Rp:0),open=circuitBuilderState.switchOpen||R<=0;return {R,I:open?0:values.Uc/R,open,series,parallel};};
const drawCircuitBuilder=(w,h)=>{
 ctx.save();ctx.clearRect(0,0,w,h);
 const sx=w/1000,sy=h/560,S=Math.min(sx,sy),X=v=>v*sx,Y=v=>v*sy;
 const ink=themeColor('--scene-ink','#54283b'),muted=themeColor('--scene-muted','#885d70'),accent=themeColor('--ui-accent-strong','#a94370');
 const rr=(x,y,ww,hh,r,fill,stroke,lw=1)=>{ctx.beginPath();ctx.roundRect(X(x),Y(y),X(ww),Y(hh),r*S);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw*S;ctx.stroke();}};
 const t=(v,x,y,z=13,c=ink,b=false)=>text(v,X(x),Y(y),Math.max(9,z*S),c,b);
 const bg=ctx.createLinearGradient(0,Y(0),0,Y(560));bg.addColorStop(0,themeColor('--scene-bg','#fff7fa'));bg.addColorStop(1,themeColor('--scene-soft','#fbe5ee'));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.13;ctx.strokeStyle=themeColor('--scene-grid','#f0d7e1');ctx.lineWidth=1*S;for(let x=28;x<1000;x+=24){ctx.beginPath();ctx.moveTo(X(x),Y(82));ctx.lineTo(X(x),Y(520));ctx.stroke();}for(let y=90;y<520;y+=24){ctx.beginPath();ctx.moveTo(X(20),Y(y));ctx.lineTo(X(980),Y(y));ctx.stroke();}ctx.restore();
 ctx.save();ctx.shadowColor='rgba(35,45,38,.22)';ctx.shadowBlur=18*S;ctx.shadowOffsetY=7*S;rr(24,18,952,520,18,themeColor('--scene-bg','#fff7fa'),themeColor('--scene-grid','#f0d7e1'),1.5);ctx.restore();
 rr(42,34,916,46,8,themeColor('--scene-ink','#54283b'),'#25312c',1);t('ЛАБОРАТОРНЫЙ СТЕНД · СБОРКА ЭЛЕКТРИЧЕСКОЙ ЦЕПИ',62,62,18,'#f4f2e8',true);
 const wire=pts=>{ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1]));for(let i=1;i<pts.length;i++)ctx.lineTo(X(pts[i][0]),Y(pts[i][1]));ctx.strokeStyle='#303b38';ctx.lineWidth=7*S;ctx.stroke();ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1])-1*S);for(let i=1;i<pts.length;i++)ctx.lineTo(X(pts[i][0]),Y(pts[i][1])-1*S);ctx.strokeStyle='#bd805b';ctx.lineWidth=1.6*S;ctx.stroke();ctx.restore();};
 const terminal=(x,y)=>{ctx.save();ctx.shadowColor='rgba(25,28,24,.25)';ctx.shadowBlur=5*S;ctx.fillStyle='#b9c0bd';ctx.beginPath();ctx.arc(X(x),Y(y),6*S,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#66716d';ctx.lineWidth=1.2*S;ctx.stroke();ctx.fillStyle='#eef1ed';ctx.beginPath();ctx.arc(X(x-1.7),Y(y-1.7),2*S,0,Math.PI*2);ctx.fill();ctx.restore();};
 const source=(x,mid)=>{rr(x-35,mid-45,70,90,9,'#303a35','#1f2924',2);rr(x-27,mid-36,54,72,6,'#e1e5df','#89948d',1);rr(x-20,mid-25,40,22,4,'#f8faf5','#aeb8b0',1);t('DC',x-10,mid-9,11,'#46524b',true);t(String(values.Uc)+' В',x-17,mid+16,12,ink,true);t('+',x-4,mid-29,13,'#b75b4b',true);t('−',x-4,mid+39,13,'#536e91',true);terminal(x,mid-45);terminal(x,mid+45);};
 const key=(x,y)=>{rr(x-27,y-15,54,30,6,'#9ca8a1','#5c6962',2);ctx.save();ctx.strokeStyle='#d5ddd5';ctx.lineWidth=3*S;ctx.beginPath();ctx.moveTo(X(x-17),Y(y));ctx.lineTo(X(x+17),Y(y));ctx.stroke();ctx.strokeStyle='#9d713b';ctx.lineWidth=4*S;ctx.beginPath();ctx.moveTo(X(x-17),Y(y));ctx.lineTo(X(x+(circuitBuilderState.switchOpen?12:17)),Y(y+(circuitBuilderState.switchOpen?-17:0)));ctx.stroke();ctx.restore();terminal(x-27,y);terminal(x+27,y);};
 const device=(p,x,y,vertical=false)=>{
  ctx.save();ctx.translate(X(x),Y(y));ctx.scale(S,S);if(vertical)ctx.rotate(Math.PI/2);
  if(p.type==='resistor'){const g=ctx.createLinearGradient(0,-14,0,14);g.addColorStop(0,'#f5e1b5');g.addColorStop(.5,'#c99c59');g.addColorStop(1,'#9d713c');ctx.fillStyle=g;ctx.strokeStyle='#8f6738';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-27,-14,54,28,7);ctx.fill();ctx.stroke();for(const [bx,col] of [[-15,'#a84f3d'],[-4,'#d7ad43'],[9,'#6c4a34']]){ctx.fillStyle=col;ctx.fillRect(bx,-12,4,24);}ctx.fillStyle='#5d4734';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('R',0,0);}
  else if(p.type==='lamp'){const g=ctx.createRadialGradient(-7,-8,2,0,0,25);g.addColorStop(0,'#fff9d6');g.addColorStop(.55,'#f5d88b');g.addColorStop(1,'#c38b48');ctx.fillStyle=g;ctx.strokeStyle='#8c7655';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#a45d37';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-9,-7);ctx.lineTo(-4,1);ctx.lineTo(0,-7);ctx.lineTo(5,1);ctx.lineTo(10,-7);ctx.stroke();}
  else if(p.type==='motor'){const g=ctx.createLinearGradient(-24,-15,24,15);g.addColorStop(0,'#65716a');g.addColorStop(.35,'#edf0e9');g.addColorStop(1,'#58645e');ctx.fillStyle=g;ctx.strokeStyle='#58645e';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-26,-17,52,34,9);ctx.fill();ctx.stroke();ctx.fillStyle='#35433d';ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f0eee3';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('M',0,1);}
  else {ctx.fillStyle='#303a35';ctx.strokeStyle='#1f2924';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-28,-28,56,56,10);ctx.fill();ctx.stroke();const g=ctx.createRadialGradient(-8,-10,2,0,0,25);g.addColorStop(0,'#fff');g.addColorStop(1,'#dce2dc');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#65736b';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,2,14,Math.PI,Math.PI*2);ctx.stroke();for(let k=0;k<=4;k++){const a=Math.PI+Math.PI*k/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*15,2+Math.sin(a)*15);ctx.lineTo(Math.cos(a)*18,2+Math.sin(a)*18);ctx.stroke();}ctx.strokeStyle='#b65a4b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(10,-10);ctx.stroke();ctx.fillStyle='#344139';ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.type==='ammeter'?'A':'V',0,12);}
  ctx.restore();terminal(x-(vertical?0:34),y-(vertical?34:0));terminal(x+(vertical?0:34),y+(vertical?34:0));
 };
 const parts=circuitBuilderState.parts,series=parts.filter(p=>p.mode==='series'),parallel=parts.filter(p=>p.mode==='parallel'),mid=286,top=166,bottom=420,left=145,right=855;
 // A plain closed base circuit: battery, wires and one physical key.
 wire([[left,top],[205,top]]);wire([[right,top],[right,bottom],[left,bottom],[left,mid+45]]);wire([[left,mid-45],[left,top]]);source(left,mid);key(232,top);
 // Series devices interrupt the upper conductor; each one has its own terminals.
 const seriesStart=330,seriesEnd=820,seriesGap=series.length?Math.min(112,(seriesEnd-seriesStart)/series.length):0;
 const seriesXs=series.map((p,i)=>seriesStart+seriesGap*(i+.5));
 if(!series.length)wire([[260,top],[right,top]]);
 else {let cursor=260;series.forEach((p,i)=>{const x=seriesXs[i],half=34;wire([[cursor,top],[x-half,top]]);device(p,x,top,false);cursor=x+half;});wire([[cursor,top],[right,top]]);}
 // Parallel elements each receive their own branch and their own connection mode.
 if(parallel.length){const step=(right-330)/(parallel.length+1);parallel.forEach((p,i)=>{const x=330+step*(i+1),half=p.type==='ammeter'||p.type==='voltmeter'?34:34;wire([[x,top],[x,mid-half]]);device(p,x,mid,true);wire([[x,mid+half],[x,bottom]]);t(circuitPartInfo[p.type].name,x-36,mid+48,10,muted,true);});}
 // Animated charge markers travel around the active loop only while the key is closed.
 if(!circuitBuilderState.switchOpen){for(let k=0;k<8;k++){const q=(elapsed*.12+k/8)%1,px=left+(right-left)*q;ctx.beginPath();ctx.arc(X(px),Y(top),3*S,0,Math.PI*2);ctx.fillStyle='#f1ad42';ctx.fill();}}
 if(!parts.length){t('Добавь приборы — они появятся в этой цепи',300,300,17,muted,true);t('Источник питания и ключ уже подключены',300,328,13,muted,false);}
 rr(58,478,884,42,8,themeColor('--scene-soft','#fbe5ee'),themeColor('--scene-grid','#f0d7e1'),1);
 const calc=circuitEquivalent(),voltage=values.Uc||0;t('U = '+voltage+' В',78,504,13,ink,true);t(calc.open?'КЛЮЧ РАЗОМКНУТ':'I = '+calc.I.toFixed(3)+' А',260,504,13,accent,true);t(calc.R?'Rэкв = '+calc.R.toFixed(2)+' Ом':'Добавь нагрузку',470,504,13,ink,true);t('P = '+(voltage*calc.I).toFixed(2)+' Вт',700,504,13,'#a4772c',true);
 ctx.restore();
};

addLab('atomStructure','Строение атома','СТРОЕНИЕ АТОМА','Меняй число протонов, нейтронов и электронов.',[{key:'protons',label:'Протоны Z',min:1,max:118,step:1,val:6,unit:''},{key:'neutrons',label:'Нейтроны N',min:0,max:30,step:1,val:6,unit:''},{key:'electrons',label:'Электроны',min:0,max:118,step:1,val:6,unit:''}],'A = Z + N','Число протонов задаёт химический элемент; нейтральный атом имеет столько же электронов, сколько протонов.','nuclear');
addLab('isotopes','Изотопы','СТРОЕНИЕ ЯДРА','Сравни изотопы одного элемента.',[{key:'zIso',label:'Число протонов Z',min:1,max:118,step:1,val:6,unit:''},{key:'nIso',label:'Число нейтронов N',min:0,max:30,step:1,val:8,unit:''}],'A = Z + N','Изотопы имеют одинаковый заряд ядра, но разное число нейтронов.','nuclear');
addLab('radioactivity','Радиоактивный распад','РАДИОАКТИВНОСТЬ','Наблюдай статистическое уменьшение числа ещё не распавшихся ядер.',[{key:'n0',label:'Начальное число ядер',min:100,max:10000,step:100,val:5000,unit:''},{key:'half',label:'Период полураспада',min:1,max:100,step:1,val:20,unit:'с'},{key:'timeR',label:'Время наблюдения',min:0,max:300,step:1,val:40,unit:'с'}],'N(t) = N₀ · 2^(−t/T₁/₂)','Это статистическая модель большого числа ядер, а не предсказание распада отдельного ядра.','nuclear');
addLab('nuclearEnergy','Энергия связи ядра','ЯДЕРНЫЕ СИЛЫ','Оцени энергию связи через дефект массы.',[{key:'dm',label:'Дефект массы Δm',min:.001,max:.2,step:.001,val:.02,unit:'а.е.м.'},{key:'aN',label:'Массовое число A',min:1,max:240,step:1,val:12,unit:''}],'Eсв = Δmc²','1 а.е.м. соответствует примерно 931,5 МэВ энергии.','nuclear');
addLab('nuclearReactions','Ядерные превращения','ЯДЕРНЫЕ РЕАКЦИИ','Проверь сохранение массового числа и заряда в записи реакции.',[{key:'aLeft',label:'Сумма A слева',min:1,max:300,step:1,val:235,unit:''},{key:'aRight',label:'Сумма A справа',min:1,max:300,step:1,val:235,unit:''},{key:'zLeft',label:'Сумма Z слева',min:1,max:120,step:1,val:92,unit:''},{key:'zRight',label:'Сумма Z справа',min:1,max:120,step:1,val:92,unit:''}],'ΣAслева = ΣAсправа · ΣZслева = ΣZсправа','В ядерной реакции сохраняются суммарное массовое число и электрический заряд.','nuclear');
addLab('chainReaction','Цепная ядерная реакция','ЯДЕРНЫЕ РЕАКЦИИ','Схематично изучи ветвление нейтронов в цепной реакции.',[{key:'multiplication',label:'Среднее число новых нейтронов',min:.5,max:3,step:.1,val:2,unit:''},{key:'generations',label:'Поколения',min:1,max:10,step:1,val:5,unit:''}],'Nₙ = N₀ · kⁿ','Схема учебная: не описывает устройство реактора и не является инженерной моделью.','nuclear');
addLab('nuclearPower','Ядерная энергетика','ЯДЕРНАЯ ЭНЕРГЕТИКА','Изучи преобразование энергии в электрическую на уровне блок-схемы.',[{key:'thermalN',label:'Тепловая мощность',min:10,max:3000,step:10,val:1000,unit:'МВт'},{key:'effN',label:'КПД установки',min:10,max:50,step:1,val:33,unit:'%'}],'Pэл = ηPтепл','Показан общий энергетический баланс электростанции без конструктивных параметров реактора.','nuclear');
addLab('inertia','Инерция и взаимодействие тел','ДИНАМИКА','Сравни изменение скорости тел разной массы при одинаковой силе.',[{key:'mIn',label:'Масса m',min:.5,max:20,step:.5,val:5,unit:'кг'},{key:'fIn',label:'Равнодействующая F',min:0,max:100,step:1,val:20,unit:'Н'}],'a = F/m','Чем больше масса при той же силе, тем меньше ускорение.','mechanics');
addLab('gravityWeight','Сила тяжести и вес тела','ДИНАМИКА','Меняй массу тела и ускорение свободного падения.',[{key:'mG',label:'Масса m',min:.1,max:100,step:.1,val:10,unit:'кг'},{key:'gG',label:'Ускорение g',min:1,max:25,step:.5,val:10,unit:'м/с²'}],'Fтяж = mg','В обычных условиях покоя относительно опоры вес по модулю равен mg.','mechanics');
addLab('floating','Плавание тел','ДАВЛЕНИЕ И АРХИМЕДОВА СИЛА','Сравни плотность тела и жидкости.',[{key:'rhoBody',label:'Плотность тела ρт',min:100,max:2000,step:10,val:700,unit:'кг/м³'},{key:'rhoLiquid',label:'Плотность жидкости ρж',min:500,max:1400,step:10,val:1000,unit:'кг/м³'}],'FА = ρжgVпогр','Тело плавает, если его средняя плотность меньше плотности жидкости.','mechanics');
addLab('simpleMachines','Простые механизмы','ПРОСТЫЕ МЕХАНИЗМЫ','Выбирай рычаг, систему блоков или наклонную плоскость. Параметры выбранного механизма меняют геометрию и движение установки.',[{key:'mSM',label:'Масса груза m',min:1,max:40,step:1,val:10,unit:'кг'},{key:'lSM',label:'Плечо рычага l',min:.5,max:4,step:.1,val:2,unit:'м'},{key:'fSM',label:'Прикладываемая сила F',min:5,max:400,step:5,val:100,unit:'Н'},{key:'angleSM',label:'Угол наклонной плоскости α',min:10,max:60,step:1,val:30,unit:'°'}],'Рычаг: F₁l₁ = F₂l₂  ·  Блоки: F = mg/n  ·  Наклонная: F = mg sin α','Идеальные простые механизмы дают выигрыш в силе за счёт увеличения пути приложения силы.','mechanics');
addLab('electrization','Электризация тел','ЭЛЕКТРОСТАТИКА','Сравни заряды тел и расстояние между ними.',[{key:'qEl1',label:'Заряд q₁',min:-20,max:20,step:1,val:5,unit:'мкКл'},{key:'qEl2',label:'Заряд q₂',min:-20,max:20,step:1,val:-5,unit:'мкКл'},{key:'rEl',label:'Расстояние r',min:1,max:100,step:1,val:20,unit:'см'}],'F = k|q₁q₂|/r²','Одноимённые заряды отталкиваются, разноимённые притягиваются.','electricity');
addLab('electroscope','Электроскоп','ЭЛЕКТРОСТАТИКА','Наблюдай, как заряд влияет на расхождение листочков электроскопа.',[{key:'qScope',label:'Заряд',min:0,max:20,step:1,val:8,unit:'нКл'}],'Листочки расходятся при заряде','Угол расхождения показан условно.','electricity');
addLab('resistanceFactors','Сопротивление проводника','ПОСТОЯННЫЙ ТОК','Измени материал, длину и площадь поперечного сечения.',[{key:'rhoR',label:'Удельное сопротивление ρ (медь 0,017; сталь 0,15)',min:.01,max:2,step:.001,val:.017,unit:'Ом·мм²/м'},{key:'lenR',label:'Длина l',min:1,max:100,step:1,val:10,unit:'м'},{key:'areaR',label:'Площадь S',min:.1,max:10,step:.1,val:1,unit:'мм²'}],'R = ρl/S','Сопротивление растёт с длиной и уменьшается при увеличении площади сечения.','electricity');
addLab('electricSafety','Предохранитель и защита цепи','ПОСТОЯННЫЙ ТОК','Сравни ток с номиналом предохранителя.',[{key:'uSafe',label:'Напряжение U',min:1,max:24,step:1,val:12,unit:'В'},{key:'rSafe',label:'Сопротивление R',min:1,max:100,step:1,val:4,unit:'Ом'},{key:'iSafe',label:'Номинал предохранителя',min:.5,max:10,step:.5,val:3,unit:'А'}],'I = U/R','При превышении номинального тока защита отключает цепь.','electricity');
addLab('electricMotor','Электродвигатель','МАГНИТНОЕ ПОЛЕ','Измени магнитную индукцию, ток и длину проводника.',[{key:'bMotor',label:'Магнитная индукция B',min:.01,max:1,step:.01,val:.2,unit:'Тл'},{key:'iMotor',label:'Ток I',min:.1,max:10,step:.1,val:2,unit:'А'},{key:'lMotor',label:'Длина проводника l',min:.01,max:.5,step:.01,val:.1,unit:'м'}],'F = BIl','Сила Ампера создаёт вращающий момент в двигателе.','electricity');
electricGroups.electrostatics.models.push('electrization','electroscope');electricGroups.dc.models.push('resistanceFactors','electricSafety');electricGroups.magnetic.models.push('electricMotor');
const nuclearGroups={atom:{title:'Строение атома',description:'Протоны, нейтроны, электроны и изотопы.',models:['atomStructure','isotopes']},radiation:{title:'Радиоактивность',description:'Распад ядер и период полураспада.',models:['radioactivity']},nucleus:{title:'Ядерные силы и реакции',description:'Энергия связи и законы сохранения в ядерных реакциях.',models:['nuclearEnergy','nuclearReactions']},energy:{title:'Ядерная энергетика',description:'Цепная реакция и преобразование энергии.',models:['chainReaction','nuclearPower']}};
delete catalog.density;delete catalog.hydrostatic;delete catalog.workPower;
const addedModelIds=new Set(['pressureSolid','pascal','floating','inertia','gravityWeight','simpleMachines','heatTransfer','humidity','soundMedium','eye','opticalDevices','interference','diffraction','atomStructure','isotopes','radioactivity','nuclearEnergy','nuclearReactions','chainReaction','nuclearPower','inertia','gravityWeight','floating','simpleMachines','electrization','electroscope','resistanceFactors','electricSafety','electricMotor']);
/* ===== LABEGE scene kit v2: unified flat-3D look for redesigned models ===== */
const ELEMENT_SYMBOLS='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const wrapCanvasText=(t,maxW,maxLines)=>{const words=String(t).split(' '),lines=[];let cur='';for(const wd of words){const nt=cur?cur+' '+wd:wd;if(cur&&ctx.measureText(nt).width>maxW){lines.push(cur);cur=wd;}else cur=nt;}if(cur)lines.push(cur);if(maxLines&&lines.length>maxLines){const kept=lines.slice(0,maxLines);kept[maxLines-1]=kept[maxLines-1].replace(/\s+\S*$/,'')+'…';return kept;}return lines;};
function readoutLayout(w){
 ctx.save();ctx.font='600 11px Arial Narrow,Arial,sans-serif';
 const narrow=w<560,raw=($('#result')?.textContent||'').trim(),parts=raw.split(' · ').filter(Boolean),lineH=15;
 let res=null,par=null;
 if(raw){
  if(narrow){const lines=wrapCanvasText(parts.join('  ·  '),w-34,3);res={x:8,y:8,w:w-16,h:lines.length*lineH+12,lines,head:false};}
  else{const maxW=Math.min(w*.5,330),lines=[];parts.forEach(p=>wrapCanvasText(p,maxW-20,2).forEach(l=>lines.push(l)));const shown=lines.slice(0,5);res={x:8,y:8,w:maxW,h:shown.length*lineH+26,lines:shown,head:true};}
 }
 if(!narrow&&active&&catalog[active]&&catalog[active].params.length){const rows=catalog[active].params.length,maxW=Math.min(Math.max(150,w*.34),230);par={x:w-maxW-9,y:8,w:maxW,h:rows*lineH+26};}
 ctx.restore();
 const bottom=Math.max(res?res.y+res.h:8,par?par.y+par.h:8);
 return{narrow,res,par,bottom};
}
drawComputedReadout=function(w,h){
 if(!active||!catalog[active])return;if(['uniform','motion','freefall','circular','projectile'].includes(active))return;
 const L=readoutLayout(w);if(!L.res)return;const r=L.res;
 ctx.save();ctx.fillStyle=themeColor('--scene-panel','rgba(255,250,253,.94)');ctx.strokeStyle=themeColor('--scene-grid','#edcbd9');ctx.lineWidth=1;
 ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,9);ctx.fill();ctx.stroke();
 let y=r.y+16;
 if(r.head){ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.font='700 10px Arial Narrow,Arial,sans-serif';ctx.fillText('РЕЗУЛЬТАТЫ ОПЫТА',r.x+10,y);y+=17;}
 ctx.fillStyle=themeColor('--ui-ink','#54283b');ctx.font='700 11px Arial Narrow,Arial,sans-serif';
 r.lines.forEach((l,i)=>ctx.fillText(l,r.x+10,y+i*15));
 ctx.restore();
};
drawParameterReadout=function(w,h){
 if(!active||!catalog[active]||!catalog[active].params.length)return;
 const L=readoutLayout(w);if(!L.par)return;const b=L.par;
 const items=catalog[active].params.map(p=>({label:p.label.replace(/\s+/g,' '),value:formatParamValue(values[p.key])+(p.unit?' '+p.unit:'')}));
 ctx.save();ctx.fillStyle=themeColor('--scene-panel','rgba(255,250,253,.94)');ctx.strokeStyle=themeColor('--scene-grid','#edcbd9');ctx.lineWidth=1;
 ctx.beginPath();ctx.roundRect(b.x,b.y,b.w,b.h,9);ctx.fill();ctx.stroke();
 ctx.fillStyle=themeColor('--ui-accent-strong','#a94370');ctx.font='700 10px Arial Narrow,Arial,sans-serif';ctx.fillText('ПАРАМЕТРЫ ОПЫТА',b.x+10,b.y+16);
 items.forEach((it,i)=>{const y=b.y+33+i*15;ctx.fillStyle=themeColor('--ui-muted','#885d70');ctx.font='500 10px Arial Narrow,Arial,sans-serif';let label=it.label;while(ctx.measureText(label).width>b.w*.56&&label.length>8)label=label.slice(0,-2)+'…';ctx.fillText(label,b.x+10,y);ctx.fillStyle=themeColor('--ui-ink','#54283b');ctx.font='700 11px Arial Narrow,Arial,sans-serif';ctx.textAlign='right';ctx.fillText(it.value,b.x+b.w-10,y);ctx.textAlign='left';});
 ctx.restore();
};

const NEW_SCENE_IDS=new Set(['atomStructure','isotopes','radioactivity','nuclearEnergy','nuclearReactions','chainReaction','nuclearPower','eye','opticalDevices','interference','diffraction']);
Object.assign(labHints,{
 atomStructure:'Число протонов определяет элемент. Добавь электроны или убери их: нейтральный атом превращается в ион.',
 isotopes:'Меняй только число нейтронов: элемент остаётся тем же, а массовое число A и масса ядра меняются.',
 radioactivity:'Каждые T½ секунд остаётся половина нераспавшихся ядер. Двигай время и следи за точкой на графике.',
 nuclearEnergy:'Ядро легче суммы масс свободных нуклонов. Разность Δm и есть энергия связи: Eсв = Δm·c².',
 nuclearReactions:'В любой ядерной реакции суммы A и Z слева и справа равны. Нарушь баланс и посмотри на индикаторы.',
 chainReaction:'Если k > 1, число нейтронов растёт от поколения к поколению; при k = 1 оно постоянно, при k < 1 цепь затухает.',
 nuclearPower:'Только часть тепловой мощности превращается в электрическую, остальное уходит в потери. Изменяй КПД и мощность.'
});

function drawNuclearScene(w,h){
 const v=values,ink=themeColor('--scene-ink','#54283b'),muted=themeColor('--scene-muted','#885d70'),accent=themeColor('--ui-accent-strong','#bd5a87'),bg=themeColor('--scene-bg','#fff7fa'),panel=themeColor('--scene-panel','rgba(255,250,253,.94)'),grid=themeColor('--scene-grid','rgba(160,120,140,.28)');
 const PRO=['#f59ab6','#a83a62'],NEU=['#a9c8dd','#4d7894'],ELE=['#9aeaee','#1f8a99'],GOLD=['#f5c27a','#b0692b'];
 const GOOD='#3f9b6a',BAD='#c4455d';
 const L=readoutLayout(w),ax=12,ay=L.bottom+10,aw=w-24,ah=Math.max(120,h-ay-12),cx=ax+aw/2,cy=ay+ah/2,wide=aw>=520;
 ctx.save();ctx.clearRect(0,0,w,h);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 const txt=(t,x,y,size=12,color=muted,weight=700,align='left')=>{ctx.save();ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial Narrow,Arial,sans-serif';ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(t,x,y);ctx.restore();};
 const card=(x,y,ww,hh,r=12,fill=panel)=>{ctx.save();ctx.fillStyle=fill;ctx.strokeStyle=grid;ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(x,y,ww,hh,r);ctx.fill();ctx.stroke();ctx.restore();};
 const ball=(x,y,r,c,shadow=true)=>{ctx.save();if(shadow&&r>5){ctx.fillStyle='rgba(80,40,60,.12)';ctx.beginPath();ctx.ellipse(x+r*.12,y+r*.9,r*.85,r*.26,0,0,7);ctx.fill();}const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.28,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='rgba(60,30,50,.25)';ctx.lineWidth=.8;ctx.stroke();ctx.restore();};
 const arr=(x1,y1,x2,y2,color=accent,wd=3)=>{ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=wd;ctx.lineCap='round';const a=Math.atan2(y2-y1,x2-x1),hd=wd*3+5;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2-Math.cos(a)*hd*.6,y2-Math.sin(a)*hd*.6);ctx.stroke();ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-hd*Math.cos(a-.5),y2-hd*Math.sin(a-.5));ctx.lineTo(x2-hd*Math.cos(a+.5),y2-hd*Math.sin(a+.5));ctx.closePath();ctx.fill();ctx.restore();};
 const halo=(x,y,r,color)=>{const g=ctx.createRadialGradient(x,y,r*.2,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();};
 const chip=(x,y,label,c)=>{ctx.save();ctx.font='700 12px Arial Narrow,Arial,sans-serif';const tw=ctx.measureText(label).width;ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y-14,tw+20,22,11);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(label,x+10,y+2);ctx.restore();return tw+20;};
 const chipR=(xr,y,label,c)=>{ctx.save();ctx.font='700 12px Arial Narrow,Arial,sans-serif';const tw=ctx.measureText(label).width;ctx.restore();chip(xr-tw-20,y,label,c);};
 const legend=(x,y,c,label)=>{ball(x+6,y-4,6,c,false);txt(label,x+17,y,12,ink,700);ctx.save();ctx.font='700 12px Arial Narrow,Arial,sans-serif';const tw=ctx.measureText(label).width;ctx.restore();return tw+34;};
 const cluster=(x,y,R,A,Z)=>{A=Math.max(1,Math.round(A));Z=Math.max(0,Math.min(A,Math.round(Z)));const c=R/Math.sqrt(A+1),rr=Math.max(2.4,c*.68);for(let i=A-1;i>=0;i--){const a=i*2.39996,d=c*Math.sqrt(i+.5),isP=Math.floor((i+1)*Z/A)-Math.floor(i*Z/A)===1;ball(x+Math.cos(a)*d+Math.sin(elapsed*2.6+i)*.5,y+Math.sin(a)*d+Math.cos(elapsed*2.2+i*1.3)*.5,rr,isP?PRO:NEU,A<40);}};
 const fmt=(n,d=1)=>Number(n).toFixed(d).replace('.',',');
 const active_=active;

 if(active_==='atomStructure'||active_==='isotopes'){
  const iso=active_==='isotopes',Z=Math.max(1,Math.round(iso?v.zIso:v.protons)),N=Math.max(0,Math.round(iso?v.nIso:v.neutrons)),E=iso?Z:Math.max(0,Math.round(v.electrons)),A=Z+N,sym=ELEMENT_SYMBOLS[Math.min(118,Z)-1]||'?';
  const leftW=wide?150:0,acx=wide?ax+leftW+(aw-leftW)/2:cx,acy=wide?cy:cy-8,maxR=Math.min((aw-leftW)*.46,(ah-(wide?10:34))*.48);
  const caps=[2,8,18,32,32,18,8];let rem=E;const shells=[];for(let i=0;i<caps.length&&rem>0;i++){const c=Math.min(caps[i],rem);shells.push(c);rem-=c;}
  const ns=Math.max(1,shells.length),Rn=Math.max(13,Math.min(maxR*.3,10+Math.cbrt(A)*6.6)),first=Rn+16,ringR=k=>ns===1?first+(maxR-first)*.5:first+(maxR-first)*k/(ns-1);
  halo(acx,acy,maxR*1.05,'rgba(246,190,208,.35)');
  shells.forEach((c,k)=>{const R=ringR(k);ctx.save();ctx.strokeStyle=grid;ctx.lineWidth=1.4;ctx.setLineDash([4,5]);ctx.beginPath();ctx.arc(acx,acy,R,0,7);ctx.stroke();ctx.restore();});
  halo(acx,acy,Rn*2.1,'rgba(240,120,160,.45)');cluster(acx,acy,Rn,A,Z);
  shells.forEach((c,k)=>{const R=ringR(k),sp=.85/(1+k*.55),er=Math.max(3.4,6.2-k*.45);for(let j=0;j<c;j++){const a=j/c*Math.PI*2+elapsed*sp+k*.7;ball(acx+Math.cos(a)*R,acy+Math.sin(a)*R,er,ELE,false);}});
  const charge=Z-E;
  if(wide){card(ax,ay,leftW-12,128,14);txt(String(A),ax+16,ay+40,18,accent,800);txt(String(Z),ax+16,ay+104,18,accent,800);txt(sym,ax+(leftW-12)/2+8,ay+88,sym.length>1?58:66,ink,800,'center');txt(iso?'Изотоп '+sym+'-'+A:'Нуклид '+sym+'-'+A,ax,ay+150,13,ink,800);txt(charge===0?'атом нейтрален':(charge>0?'ион: заряд +'+charge:'ион: заряд −'+(-charge)),ax,ay+168,12,charge===0?GOOD:BAD,700);let ly=ay+194;[[PRO,'протоны  '+Z],[NEU,'нейтроны  '+N],[ELE,'электроны  '+E]].forEach(([c,l])=>{legend(ax,ly,c,l);ly+=20;});}
  else{let x=ax+2;const y=ay+ah-6;x+=legend(x,y,PRO,'p '+Z);x+=legend(x,y,NEU,'n '+N);x+=legend(x,y,ELE,'e '+E);txt(sym+'-'+A+(charge===0?' · нейтрален':' · заряд '+(charge>0?'+':'−')+Math.abs(charge)),ax+aw-2,y,12,ink,800,'right');}
 }

 if(active_==='radioactivity'){
  const T=Math.max(.01,v.half),N0=v.n0,t=v.timeR,Nt=N0*Math.pow(.5,t/T),COUNT=100,remain=Math.round(COUNT*Nt/N0);
  const gridW=aw*(wide?.42:.44),gx=ax,gy=ay,gh=ah-26,cell=Math.min(gridW/10,gh/10);
  card(gx-4,gy-2,cell*10+8,cell*10+4,14);
  const perm=i=>(i*37+11)%COUNT,intact=i=>perm(i)<remain;
  for(let i=0;i<COUNT;i++){const px=gx+(i%10+.5)*cell,py=gy+(Math.floor(i/10)+.5)*cell,r=cell*.36;if(intact(i))ball(px,py,r,GOLD,false);else{ctx.save();ctx.strokeStyle='rgba(140,120,150,.45)';ctx.lineWidth=1.2;ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(px,py,r*.82,0,7);ctx.stroke();ctx.restore();}}
  for(let k=0;k<3;k++){const ph=elapsed*.9+k/3,id=Math.floor(ph),p=ph-id,idx=(id*13+k*29)%COUNT;if(!intact(idx)){const px=gx+(idx%10+.5)*cell,py=gy+(Math.floor(idx/10)+.5)*cell,a=(idx*2.1+k)%6.28;ctx.save();ctx.globalAlpha=1-p;ball(px+Math.cos(a)*p*cell*1.5,py+Math.sin(a)*p*cell*1.5,cell*.13,ELE,false);ctx.restore();}}
  txt(wide?'Не распалось: '+remain+' из 100 ядер':'Осталось '+remain+' из 100',gx,gy+cell*10+20,12,ink,800);
  // graph
  const gX=ax+gridW+(wide?34:14),gW=aw-gridW-(wide?34:14),gY=ay+4,gH=ah-38,pl=34,pb=24,pw=gW-pl-8,ph=gH-pb-6,tmax=Math.max(4*T,t*1.05),X=tt=>gX+pl+tt/tmax*pw,Y=n=>gY+6+ph-n/N0*ph;
  card(gX-2,gY-4,gW+4,gH+8,14);
  ctx.save();ctx.strokeStyle=muted;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(gX+pl,gY+6);ctx.lineTo(gX+pl,gY+6+ph);ctx.lineTo(gX+pl+pw,gY+6+ph);ctx.stroke();ctx.restore();
  [['N₀',1],['½',.5],['¼',.25],['⅛',.125]].forEach(([l,f])=>{const yy=Y(N0*f);ctx.save();ctx.strokeStyle=grid;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(gX+pl,yy);ctx.lineTo(gX+pl+pw,yy);ctx.stroke();ctx.restore();txt(l,gX+pl-5,yy+4,11,muted,700,'right');});
  for(let k=1;k*T<=tmax&&k<=6;k++){const xx=X(k*T);ctx.save();ctx.strokeStyle=grid;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(xx,gY+6);ctx.lineTo(xx,gY+6+ph);ctx.stroke();ctx.restore();if((wide||k<=3)&&Math.abs(xx-X(t))>26)txt(k===1?'T½':k+'T½',xx,gY+6+ph+15,11,muted,700,'center');}
  ctx.save();ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.lineJoin='round';ctx.beginPath();for(let i=0;i<=80;i++){const tt=tmax*i/80,xx=X(tt),yy=Y(N0*Math.pow(.5,tt/T));i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();ctx.restore();
  const px=X(t),py=Y(Nt);ctx.save();ctx.strokeStyle=ink;ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,gY+6+ph);ctx.stroke();ctx.restore();ball(px,py,6,GOLD,false);
  txt('N(t) = '+Math.round(Nt),Math.min(px+8,gX+gW-70),Math.max(py-8,gY+16),12,ink,800);txt('t = '+t+' с',px,gY+6+ph+15,11,ink,800,'center');
 }

 if(active_==='nuclearEnergy'){
  const A=Math.max(1,Math.round(v.aN)),dm=v.dm,Eb=dm*931.5,band=Math.min(78,ah*.34),sceneH=ah-band-6,nShown=Math.min(36,Math.max(4,A)),Z=Math.round(nShown/2);
  const lx=ax+aw*.2,rx=ax+aw*.8,sy=ay+sceneH/2;
  card(ax,ay,aw*.4-6,sceneH,14);txt('свободные нуклоны',ax+10,ay+17,12,muted,700);
  for(let i=0;i<nShown;i++){const a=i*2.39996,d=Math.sqrt((i+.5)/nShown),px=lx+Math.cos(a)*d*aw*.15+Math.sin(elapsed*1.3+i)*3,py=sy+4+Math.sin(a)*d*(sceneH*.34)+Math.cos(elapsed*1.1+i*1.7)*3;ball(px,py,Math.max(3.2,Math.min(7,sceneH*.045)),i%2?PRO:NEU,false);}
  card(ax+aw*.6+6,ay,aw*.4-6,sceneH,14);txt('связанное ядро',ax+aw*.6+16,ay+17,12,muted,700);
  const Rn=Math.min(sceneH*.34,aw*.15,14+Math.cbrt(A)*6),glow=Math.max(.15,Math.min(1,dm/.2));halo(rx,sy+6,Rn*(2+glow*1.3),'rgba(245,170,90,'+(.28+glow*.3)+')');
  for(let j=0;j<8;j++){const a=elapsed*1.6+j*Math.PI/4,r1=Rn*1.15,r2=Rn*(1.45+glow*.8);ctx.save();ctx.strokeStyle='#e39a4d';ctx.lineWidth=2.4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(rx+Math.cos(a)*r1,sy+6+Math.sin(a)*r1);ctx.lineTo(rx+Math.cos(a)*r2,sy+6+Math.sin(a)*r2);ctx.stroke();ctx.restore();}
  cluster(rx,sy+6,Rn,nShown,Z);
  arr(ax+aw*.4+2,sy,ax+aw*.6-2,sy,accent,3.5);txt('Eсв',cx,sy-12,14,accent,800,'center');
  // mass bars
  const bx=ax+110,bw=aw-120,by=ay+sceneH+8,frac=Math.min(.4,.05+dm/.2*.3);
  txt('Σm нуклонов',ax,by+11,12,ink,700);ctx.fillStyle=NEU[0];ctx.beginPath();ctx.roundRect(bx,by,bw,13,6);ctx.fill();
  txt('m ядра',ax,by+31,12,ink,700);ctx.fillStyle=PRO[0];ctx.beginPath();ctx.roundRect(bx,by+20,bw*(1-frac),13,6);ctx.fill();
  ctx.save();ctx.fillStyle='rgba(227,154,77,.35)';ctx.strokeStyle='#e39a4d';ctx.setLineDash([3,3]);ctx.beginPath();ctx.roundRect(bx+bw*(1-frac),by+20,bw*frac,13,6);ctx.fill();ctx.stroke();ctx.restore();
  txt('Δm',bx+bw*(1-frac/2),by+30,11,'#8c5320',800,'center');
  txt('Eсв = '+fmt(Eb,2)+' МэВ  ·  Eсв/A = '+fmt(Eb/A,2)+' МэВ/нуклон',ax,by+52,13,ink,800);
 }

 if(active_==='nuclearReactions'){
  const AL=Math.round(v.aLeft),AR=Math.round(v.aRight),ZL=Math.round(v.zLeft),ZR=Math.round(v.zRight),okA=AL===AR,okZ=ZL===ZR,band=64,sceneH=ah-band;
  const sy=ay+sceneH/2-4,lx=ax+aw*.22,rx=ax+aw*.78,R=A=>Math.min(sceneH*.4,aw*.17,12+Math.cbrt(A)*6.2);
  card(ax,ay,aw*.4,sceneH,14);card(ax+aw*.6,ay,aw*.4,sceneH,14);
  const RL=R(AL),RR=R(AR);halo(lx,sy,RL*2,'rgba(246,150,180,.3)');halo(rx,sy,RR*2,'rgba(150,190,220,.35)');
  cluster(lx,sy,RL,Math.min(AL,70),Math.min(AL,70)*ZL/Math.max(1,AL));cluster(rx,sy,RR,Math.min(AR,70),Math.min(AR,70)*ZR/Math.max(1,AR));
  txt('до',ax+12,ay+18,12,muted,700);txt('после',ax+aw*.6+12,ay+18,12,muted,700);
  txt('A = '+AL+'   Z = '+ZL,lx,ay+sceneH-12,13,ink,800,'center');txt('A = '+AR+'   Z = '+ZR,rx,ay+sceneH-12,13,ink,800,'center');
  arr(ax+aw*.4+8,sy,ax+aw*.6-8,sy,accent,3.5);
  const by=ay+sceneH+10,half=(aw-10)/2;
  [['ΣA',AL,AR,okA,ax],['ΣZ',ZL,ZR,okZ,ax+half+10]].forEach(([n,l,r,ok,x])=>{ctx.save();ctx.fillStyle=ok?'rgba(63,155,106,.14)':'rgba(196,69,93,.14)';ctx.strokeStyle=ok?GOOD:BAD;ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(x,by,half,44,12);ctx.fill();ctx.stroke();ctx.restore();txt(n+':  '+l+(ok?'  =  ':'  ≠  ')+r,x+14,by+27,15,ink,800);txt(wide?(ok?'сохраняется ✓':'не сохраняется ✗'):(ok?'✓':'✗'),x+half-12,by+27,wide?13:17,ok?GOOD:BAD,800,'right');});
 }

 if(active_==='chainReaction'){
  const gens=Math.max(1,Math.min(10,Math.round(v.generations))),k=v.multiplication,band=40,sceneH=ah-band,colW=aw/gens,maxShow=Math.max(4,Math.floor((sceneH-18)/(wide?15:13)));
  card(ax,ay,aw,sceneH,14);
  const cols=[];for(let n=0;n<gens;n++){const real=Math.pow(k,n),cnt=Math.max(1,Math.min(maxShow,Math.round(real)));cols.push({real,cnt,x:ax+colW*(n+.5)});}
  const yOf=(col,j)=>ay+18+(sceneH-30)*(col.cnt===1?.5:(j+.5)/col.cnt);
  ctx.save();ctx.strokeStyle='rgba(200,130,90,.55)';ctx.lineWidth=1.1;for(let n=0;n<gens-1;n++){const a=cols[n],b=cols[n+1];for(let j=0;j<b.cnt;j++){const par=Math.min(a.cnt-1,Math.floor(j*a.cnt/b.cnt));ctx.beginPath();ctx.moveTo(a.x,yOf(a,par));ctx.lineTo(b.x,yOf(b,j));ctx.stroke();}}ctx.restore();
  cols.forEach((c,n)=>{for(let j=0;j<c.cnt;j++){const y=yOf(c,j),r=Math.max(3.2,Math.min(8,colW*.2,(sceneH-30)/c.cnt*.42));ball(c.x,y,r,n===0?PRO:GOLD,false);}txt(c.real>=1000?Math.round(c.real/100)/10+'k':(c.real>=10?Math.round(c.real):fmt(c.real,1)),c.x,ay+sceneH-6,11,muted,800,'center');});
  const reg=k>1.001?['k > 1 · лавинообразный рост',BAD]:(k<.999?['k < 1 · цепь затухает',muted]:['k = 1 · стационарный режим',GOOD]);
  txt('Поколений: '+gens+'  ·  k = '+fmt(k,1),ax,ay+sceneH+26,13,ink,800);if(wide)chipR(ax+aw,ay+sceneH+22,reg[0],reg[1]);else chipR(ax+aw,ay+sceneH+22,reg[0].split(' · ')[0],reg[1]);
 }

 if(active_==='nuclearPower'){
  const P=Math.max(10,v.thermalN),eta=Math.max(10,Math.min(50,v.effN))/100,Pe=P*eta,loss=P-Pe,band=48,sceneH=ah-band,n=4,gap=aw>480?30:16,bw=(aw-gap*(n-1))/n,bh=Math.min(sceneH*.62,110),by=ay+8;
  const names=wide?['Источник тепла','Турбина','Генератор','Сеть']:['Тепло','Турбина','Генератор','Сеть'],ic=(i,x,y,s)=>{ctx.save();ctx.translate(x,y);if(i===0){halo(0,0,s*.9,'rgba(245,150,90,.5)');ball(0,0,s*.38,GOLD,false);}else if(i===1){ctx.rotate(elapsed*(.6+eta*3));for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.fillStyle='#8c8497';ctx.beginPath();ctx.ellipse(s*.22,0,s*.22,s*.07,0,0,7);ctx.fill();}ctx.fillStyle=accent;ctx.beginPath();ctx.arc(0,0,s*.07,0,7);ctx.fill();}else if(i===2){ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,s*.3,0,7);ctx.stroke();ctx.rotate(elapsed*(.6+eta*3));ctx.fillStyle=NEU[1];ctx.fillRect(-s*.24,-s*.05,s*.48,s*.1);}else{ctx.strokeStyle=ink;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-s*.2,s*.32);ctx.lineTo(0,-s*.32);ctx.lineTo(s*.2,s*.32);ctx.moveTo(-s*.26,-s*.05);ctx.lineTo(s*.26,-s*.05);ctx.moveTo(-s*.2,-s*.2);ctx.lineTo(s*.2,-s*.2);ctx.stroke();}ctx.restore();};
  for(let i=0;i<n;i++){const x=ax+i*(bw+gap);card(x,by,bw,bh,14);ic(i,x+bw/2,by+bh*.4,Math.min(bw,bh)*.9);txt(names[i],x+bw/2,by+bh-12,aw>480?13:11,ink,800,'center');if(i<n-1){const thick=Math.max(2,Math.min(9,(i<2?P:Pe)/3000*9+2));arr(x+bw+2,by+bh*.4,x+bw+gap-2,by+bh*.4,i<2?'#e39a4d':GOOD,thick*.55);}}
  const sy=by+bh+14,bwTot=aw,pe=Math.max(.06,eta);ctx.fillStyle='rgba(227,154,77,.9)';ctx.beginPath();ctx.roundRect(ax,sy,bwTot,18,9);ctx.fill();ctx.fillStyle=GOOD;ctx.beginPath();ctx.roundRect(ax,sy,bwTot*pe,18,9);ctx.fill();
  txt('Pэл '+fmt(Pe,0)+' МВт',ax+8,sy+13,12,'#fff',800);if(bwTot*(1-pe)>110)txt('потери '+fmt(loss,0)+' МВт',ax+bwTot-8,sy+13,12,'#fff',800,'right');
  txt('Pтепл = '+P+' МВт  ·  КПД η = '+Math.round(eta*100)+'%',ax,sy+40,13,ink,800);
 }
 ctx.restore();
}

/* ===== LABEGE 3D scenes: glossy lab-bench look (Three.js) ===== */
const S3={ok:false,tried:false,cv:null,r:null,sc:null,cam:null,root:new (window.THREE?THREE.Group:Object)(),key:'',rotY:.5,rotX:.16,drag:false,auto:true,autoT:0,upd:null,cfg:{},labels:[],lw:0,lh:0,floor:null,ring:null,m:{},g:{},tex:{}};
function s3Ready(){
 if(S3.tried)return S3.ok;S3.tried=true;
 try{
  if(!window.THREE)return false;
  const cv=document.createElement('canvas');cv.id='scene3DCanvas';cv.style.cssText='position:absolute;left:0;z-index:3;width:100%;display:none;touch-action:pan-y;cursor:grab';
  canvas.parentElement.appendChild(cv);
  const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.9;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,.1,100);
  const ec=document.createElement('canvas');ec.width=512;ec.height=256;const eg=ec.getContext('2d'),gr=eg.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#fbeaf2');gr.addColorStop(.5,'#d9a9c2');gr.addColorStop(1,'#7d5470');eg.fillStyle=gr;eg.fillRect(0,0,512,256);eg.fillStyle='rgba(255,255,255,.95)';[[60,30,110,50],[300,20,130,46],[430,70,60,90]].forEach(q=>eg.fillRect(q[0],q[1],q[2],q[3]));
  const et=new THREE.CanvasTexture(ec);et.mapping=THREE.EquirectangularReflectionMapping;et.encoding=THREE.sRGBEncoding;const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromEquirectangular(et).texture;pm.dispose();
  sc.add(new THREE.HemisphereLight(0xfff2f7,0xcbb2d6,.4));
  const sun=new THREE.DirectionalLight(0xffffff,1.25);sun.position.set(4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:30});sun.shadow.radius=5;sun.shadow.bias=-.0004;sc.add(sun);
  const rim=new THREE.PointLight(0xff7aa8,.9,40);rim.position.set(-6,2,-4);sc.add(rim);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshStandardMaterial({color:0xf3d3e1,roughness:.55,metalness:0,transparent:true,opacity:.82}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;sc.add(floor);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.955,.985,96),new THREE.MeshBasicMaterial({color:0xbd5a87,transparent:true,opacity:.55,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;sc.add(ring);
  sc.add(S3.root);
  const tx=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);};
  S3.tex={pink:tx('rgba(255,110,160,.5)','rgba(255,110,160,0)'),cyan:tx('rgba(80,230,240,.9)','rgba(80,230,240,0)'),gold:tx('rgba(255,190,90,.7)','rgba(255,190,90,0)')};
  S3.g={sph:new THREE.SphereGeometry(1,36,24)};
  const P=(c,rough=.3,extra={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:rough,metalness:.05,clearcoat:1,clearcoatRoughness:.15},extra));
  S3.m={P:P(0xe8467d),N:P(0x6f9bbd,.32),G:P(0xe39512,.22,{metalness:.5}),ghost:P(0xcdbfd6,.1,{transparent:true,opacity:.28,clearcoat:0}),
   E:new THREE.MeshStandardMaterial({color:0x2fc4d6,emissive:0x0e9fb5,emissiveIntensity:.8,roughness:.2,metalness:.1}),
   metal:new THREE.MeshStandardMaterial({color:0x8c8497,roughness:.35,metalness:.7}),copper:new THREE.MeshStandardMaterial({color:0xc9783f,roughness:.35,metalness:.8}),
   body:P(0xe9b9cd,.35),glass:P(0xffffff,.05,{transparent:true,opacity:.22,clearcoat:1})};
  const ov=document.createElement('canvas');ov.style.cssText='position:absolute;left:0;z-index:4;width:100%;pointer-events:none;display:none';canvas.parentElement.appendChild(ov);S3.ov=ov;
  S3.cv=cv;S3.r=r;S3.sc=sc;S3.cam=cam;S3.floor=floor;S3.ring=ring;
  cv.addEventListener('pointerdown',e=>{S3.drag=true;S3.lx=e.clientX;S3.ly=e.clientY;S3.auto=false;cv.style.cursor='grabbing';try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(!S3.drag)return;S3.rotY+=(e.clientX-S3.lx)*.01;S3.rotX=Math.max(-.8,Math.min(.8,S3.rotX+(e.clientY-S3.ly)*.008));S3.lx=e.clientX;S3.ly=e.clientY;});
  const up=()=>{S3.drag=false;cv.style.cursor='grab';clearTimeout(S3.autoT);S3.autoT=setTimeout(()=>{if(!S3.drag&&S3.cfg.auto)S3.auto=true;},2500);};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  S3.ok=true;
 }catch(e){S3.ok=false;console.warn('3D unavailable',e);}
 return S3.ok;
}
function s3Clear(){const rt=S3.root;while(rt.children.length){const o=rt.children.pop();o.traverse(m=>{if(m.geometry&&m.geometry!==S3.g.sph&&m.geometry!==S3.g.beam)m.geometry.dispose();if(m.material&&m.userData.own)m.material.dispose();});}}
function s3Sprite(tex,size,op=.5){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:op}));s.scale.setScalar(size);s.userData.own=true;return s;}
function s3Ball(parent,mat,r,x=0,y=0,z=0){const m=new THREE.Mesh(S3.g.sph,mat);m.scale.setScalar(r);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
function s3Cluster(parent,A,Z,Rt,cap=70){A=Math.max(1,Math.round(A));const n=Math.min(A,cap),z=Math.min(n,Math.round(Z*n/A)),rn=n>1?Rt/(Math.cbrt(n)*1.18+.6):Rt,R=rn*Math.cbrt(n)*1.18,parts=[];
 for(let i=0;i<n;i++){const phi=Math.acos(1-2*(i+.5)/n),th=i*2.39996,rr=n>1?R*Math.cbrt((i+.5)/n):0,isP=Math.floor((i+1)*z/n)-Math.floor(i*z/n)===1,m=s3Ball(parent,isP?S3.m.P:S3.m.N,rn,Math.sin(phi)*Math.cos(th)*rr,Math.cos(phi)*rr,Math.sin(phi)*Math.sin(th)*rr);m.userData.b=m.position.clone();m.userData.p=i*1.7;parts.push(m);}
 return parts;}
function s3Wig(parts,t,a=.012){parts.forEach(m=>{const b=m.userData.b,p=m.userData.p;m.position.set(b.x+Math.sin(t*3+p)*a,b.y+Math.cos(t*2.7+p)*a,b.z+Math.sin(t*2.3+p*1.3)*a);});}
function s3Arrow(len,color,rad=.09){const g=new THREE.Group(),mt=new THREE.MeshStandardMaterial({color,roughness:.35,metalness:.1,emissive:color,emissiveIntensity:.25}),c=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,len-rad*4,16),mt);c.rotation.z=-Math.PI/2;c.position.x=(len-rad*4)/2;const h=new THREE.Mesh(new THREE.ConeGeometry(rad*2.2,rad*4.5,20),mt);h.rotation.z=-Math.PI/2;h.position.x=len-rad*2.2;c.castShadow=h.castShadow=true;g.add(c,h);return g;}

function s3Build(){
 const v=values,rt=S3.root,M=S3.m;s3Clear();rt.position.set(0,0,0);S3.upd=()=>{};S3.labels=[];
 const cfg=S3.cfg={d:13,floorY:-2.4,floorR:5,band:0,shift:0,auto:false,rotY:.18,lookY:-.3};
 if(typeof s3BuildOptics==='function'&&s3BuildOptics(active,cfg,v))return;
 const id=active;
 if(id==='atomStructure'||id==='isotopes'){
  const iso=id==='isotopes',Z=Math.max(1,Math.round(iso?v.zIso:v.protons)),N=Math.max(0,Math.round(iso?v.nIso:v.neutrons)),E=iso?Z:Math.max(0,Math.round(v.electrons)),A=Z+N;
  Object.assign(cfg,{d:13,floorY:-3.8,floorR:5.2,auto:true,rotY:.5,shift:.0,fitW:8});
  const nuc=new THREE.Group();rt.add(nuc);const rn=.3,R=rn*Math.cbrt(A)*1.18+rn*.6,parts=s3Cluster(nuc,A,Z,R);
  const gl=s3Sprite(S3.tex.pink,R*4.4,.55);nuc.add(gl);
  const caps=[2,8,18,32,32,18,8];let rem=E;const cnt=[];for(let i=0;i<caps.length&&rem>0;i++){const c=Math.min(caps[i],rem);cnt.push(c);rem-=c;}
  const ns=Math.max(1,cnt.length),maxR=3.3,first=Math.max(R+.9,1.7),shells=[];
  cnt.forEach((c,k)=>{const radius=ns===1?first+.7:first+(maxR-first)*k/(ns-1),g=new THREE.Group();g.rotation.set(.35+k*.95,k*.7,.25+k*.55);rt.add(g);
   const tor=new THREE.Mesh(new THREE.TorusGeometry(radius,.022,10,180),new THREE.MeshBasicMaterial({color:0xa8457f,transparent:true,opacity:.7}));tor.userData.own=true;tor.rotation.x=Math.PI/2;g.add(tor);
   const els=[];for(let j=0;j<c;j++){const e=s3Ball(g,M.E,.15);e.add(s3Sprite(S3.tex.cyan,3.6,.3));els.push(e);}
   shells.push({radius,els,speed:.9/(1+k*.55)*(k%2?-1:1)});});
  S3.upd=t=>{s3Wig(parts,t);shells.forEach(s=>{const c=s.els.length;s.els.forEach((e,j)=>{const a=j/c*Math.PI*2+t*s.speed;e.position.set(Math.cos(a)*s.radius,0,Math.sin(a)*s.radius);});});};
 }
 else if(id==='radioactivity'){
  const T=Math.max(.01,v.half),N0=v.n0,t0=v.timeR,remain=Math.round(100*N0*Math.pow(.5,t0/T)/N0),perm=i=>(i*37+11)%100;
  Object.assign(cfg,{d:9.5,floorY:-1.95,floorR:2.9,auto:true,rotY:.55,lookY:0,shift:-.23,fitW:8});
  const pos=i=>new THREE.Vector3((i%5-2)*.62,(Math.floor(i/5)%5-2)*.62,(Math.floor(i/25)-1.5)*.62),nodes=[];
  for(let i=0;i<100;i++){const p=pos(i),intact=perm(i)<remain,m=s3Ball(rt,intact?M.G:M.ghost,intact?.21:.15,p.x,p.y,p.z);if(!intact)m.castShadow=false;nodes.push({m,intact,p});}
  const alp=[0,1,2].map(()=>{const m=new THREE.Mesh(S3.g.sph,new THREE.MeshStandardMaterial({color:0x2fc4d6,emissive:0x0e9fb5,emissiveIntensity:.9,transparent:true}));m.userData.own=true;m.scale.setScalar(.08);rt.add(m);return m;});
  S3.upd=t=>{alp.forEach((m,k)=>{const ph=t*.9+k/3,id2=Math.floor(ph),p=ph-id2,idx=(id2*13+k*29)%100,nd=nodes[idx];if(nd.intact){m.visible=false;return;}m.visible=true;const a=(idx*2.1+k)%6.28,b=(idx*1.3+k)%3.1-1.5;m.position.set(nd.p.x+Math.cos(a)*p*1.7,nd.p.y+Math.sin(b)*p*1.2,nd.p.z+Math.sin(a)*p*1.7);m.material.opacity=1-p;});};
 }
 else if(id==='nuclearEnergy'){
  const A=Math.max(1,Math.round(v.aN)),dm=v.dm,glow=Math.max(.15,Math.min(1,dm/.2)),n=Math.min(36,Math.max(4,A));
  Object.assign(cfg,{d:11.5,floorY:-2.2,floorR:6,band:78,rotY:.12,lookY:-.2,fitW:11});
  const free=new THREE.Group();free.position.x=-3.1;rt.add(free);const fp=[];
  for(let i=0;i<n;i++){const phi=Math.acos(1-2*(i+.5)/n),th=i*2.39996,rr=1.45*Math.cbrt((i+.5)/n),m=s3Ball(free,i%2?M.P:M.N,.24,Math.sin(phi)*Math.cos(th)*rr,Math.cos(phi)*rr*.8,Math.sin(phi)*Math.sin(th)*rr);m.userData.b=m.position.clone();m.userData.p=i*1.9;fp.push(m);}
  const nuc=new THREE.Group();nuc.position.x=3.1;rt.add(nuc);const Rn=Math.min(1.25,.7+Math.cbrt(A)*.2),parts=s3Cluster(nuc,n,n/2,Rn);
  const gl=s3Sprite(S3.tex.gold,Rn*(3+glow*2),.55+glow*.4);nuc.add(gl);
  const rays=new THREE.Group();nuc.add(rays);for(let j=0;j<10;j++){const c=new THREE.Mesh(new THREE.ConeGeometry(.07,.5+glow*.5,10),new THREE.MeshBasicMaterial({color:0xf0a34d}));c.userData.own=true;const a=j/10*Math.PI*2;c.position.set(Math.cos(a)*(Rn+.45+glow*.2),Math.sin(a)*(Rn+.45+glow*.2),0);c.rotation.z=a-Math.PI/2;rays.add(c);}
  const ar=s3Arrow(2.3,0xbd5a87,.1);ar.position.set(-1.15,0,0);rt.add(ar);
  S3.upd=t=>{s3Wig(parts,t);rays.rotation.z=t*1.6;fp.forEach(m=>{const b=m.userData.b,p=m.userData.p;m.position.set(b.x+Math.sin(t*1.3+p)*.18,b.y+Math.cos(t*1.1+p*1.7)*.18,b.z+Math.sin(t*1.5+p*.7)*.18);});};
 }
 else if(id==='nuclearReactions'){
  const AL=Math.round(v.aLeft),AR=Math.round(v.aRight),ZL=Math.round(v.zLeft),ZR=Math.round(v.zRight),Rf=A=>Math.min(1.3,.45+Math.cbrt(Math.max(1,A))*.13);
  Object.assign(cfg,{d:12.5,floorY:-2.5,floorR:6.5,band:64,rotY:.12,lookY:-.2,fitW:11});
  const L=new THREE.Group(),Rg=new THREE.Group();L.position.x=-3.3;Rg.position.x=3.3;rt.add(L,Rg);
  const pl=s3Cluster(L,AL,ZL,Rf(AL)),pr=s3Cluster(Rg,AR,ZR,Rf(AR));L.add(s3Sprite(S3.tex.pink,Rf(AL)*3,.25));Rg.add(s3Sprite(S3.tex.cyan,Rf(AR)*3,.12));
  const ar=s3Arrow(2.6,0xbd5a87,.1);ar.position.set(-1.3,0,0);rt.add(ar);
  S3.upd=t=>{s3Wig(pl,t);s3Wig(pr,t);};
 }
 else if(id==='chainReaction'){
  const gens=Math.max(1,Math.min(10,Math.round(v.generations))),k=v.multiplication,sp=Math.min(1.2,9.5/gens),cols=[],lineV=[];
  Object.assign(cfg,{d:10.5,floorY:-2.5,floorR:6,band:46,rotY:.2,lookY:-.1,fitW:Math.min(12,gens*sp+1.8)});
  for(let n=0;n<gens;n++){const cnt=Math.max(1,Math.min(9,Math.round(Math.pow(k,n)))),x=(n-(gens-1)/2)*sp,col=[];
   for(let j=0;j<cnt;j++){const y=cnt===1?0:(j/(cnt-1)-.5)*4,z=Math.sin(j*2.1+n)*.55,r=Math.min(.24,Math.max(.1,1.6/cnt*.55,.1));col.push({x,y,z});const m=s3Ball(rt,n===0?M.P:M.G,r,x,y,z);m.userData.o=Math.random();}
   cols.push(col);}
  for(let n=0;n<gens-1;n++){const a=cols[n],b=cols[n+1];b.forEach((q,j)=>{const p=a[Math.min(a.length-1,Math.floor(j*a.length/b.length))];lineV.push(p.x,p.y,p.z,q.x,q.y,q.z);});}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lineV,3));const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xc8825a,transparent:true,opacity:.75}));ln.userData.own=true;rt.add(ln);
  S3.upd=t=>{rt.position.y=Math.sin(t*1.2)*.04;};
 }
 else if(id==='nuclearPower'){
  const P=Math.max(10,v.thermalN),eta=Math.max(10,Math.min(50,v.effN))/100,sp=.6+eta*3;
  Object.assign(cfg,{d:11.5,floorY:-1.75,floorR:6.6,band:50,rotY:.2,lookY:-.3,fitW:13.6});
  const xs=[-4.5,-1.5,1.5,4.5];
  const reac=new THREE.Group();reac.position.x=xs[0];rt.add(reac);const core=s3Ball(reac,M.G,.8,0,.05,0);reac.add(s3Sprite(S3.tex.gold,3.4,.8));
  const cyl=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,2.1,40,1,true),M.glass);cyl.userData.own=false;reac.add(cyl);
  [-1.05,1.05].forEach(y=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,.12,40),M.metal);c.position.y=y;c.castShadow=true;reac.add(c);});
  const tur=new THREE.Group();tur.position.x=xs[1];rt.add(tur);const bl=new THREE.Group();tur.add(bl);
  for(let j=0;j<7;j++){const b=new THREE.Mesh(new THREE.BoxGeometry(.07,.85,.32),M.metal);const a=j/7*Math.PI*2;b.position.set(Math.cos(a)*.55,Math.sin(a)*.55,0);b.rotation.z=a-Math.PI/2+.5;b.castShadow=true;bl.add(b);}
  s3Ball(bl,M.P,.14);const rr=new THREE.Mesh(new THREE.TorusGeometry(1,.07,12,60),M.metal);rr.castShadow=true;tur.add(rr);
  const gen=new THREE.Group();gen.position.x=xs[2];rt.add(gen);const gb=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,1.5,36),M.body);gb.rotation.z=Math.PI/2;gb.castShadow=true;gen.add(gb);
  [-.5,0,.5].forEach(x=>{const t2=new THREE.Mesh(new THREE.TorusGeometry(.64,.07,10,40),M.copper);t2.rotation.y=Math.PI/2;t2.position.x=x;gen.add(t2);});
  const py=new THREE.Group();py.position.x=xs[3];rt.add(py);
  [[-.5],[.5]].forEach(([x])=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.045,.07,2.5,8),M.metal);l.position.set(x*.55,.1,0);l.rotation.z=-x*.16;l.castShadow=true;py.add(l);});
  [-.55,.15,.8].forEach((y,i)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(1.5-i*.35,.06,.06),M.metal);b.position.y=y+.2;b.castShadow=true;py.add(b);});
  const pipe=(a,b,col)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,b-a-1.1,14),new THREE.MeshStandardMaterial({color:col,roughness:.35,metalness:.2,emissive:col,emissiveIntensity:.2}));m.userData.own=true;m.rotation.z=Math.PI/2;m.position.x=(a+b)/2;m.castShadow=true;rt.add(m);};
  pipe(xs[0]+.2,xs[1]-.2,0xe39a4d);pipe(xs[1]+.2,xs[2]-.2,0xe39a4d);pipe(xs[2]+.2,xs[3]-.2,0x3f9b6a);
  ['Источник тепла','Турбина','Генератор','Сеть'].forEach((n,i)=>S3.labels.push({x:xs[i],y:-1.45,t:n}));
  S3.upd=t=>{bl.rotation.z=-t*sp;};
 }
}

function s3Frame(w,h,top,bandPx){
 const cfg=S3.cfg,H=Math.max(120,h-bandPx),cv=S3.cv;
 if(cv.style.display!=='block'){cv.style.display='block';S3.ov.style.display='block';}
 const ct=canvas.offsetTop;if(S3.lt!==ct||S3.lh!==H||S3.lw!==w){cv.style.top=ct+'px';cv.style.height=H+'px';S3.r.setSize(w,H,false);const dpr=Math.min(window.devicePixelRatio||1,2);S3.ov.style.top=ct+'px';S3.ov.style.height=H+'px';S3.ov.width=Math.round(w*dpr);S3.ov.height=Math.round(H*dpr);S3.dpr=dpr;S3.lt=ct;S3.lh=H;S3.lw=w;}
 const cam=S3.cam,asp=w/H;cam.aspect=asp;
 const wideAtom=(active==='atomStructure'||active==='isotopes')&&w>=544;
 const sh=wideAtom?.13:cfg.shift;
 cam.setViewOffset(w,H,-sh*w,-top*.5,w,H);
 cam.updateProjectionMatrix();
 const d=Math.max(cfg.d,(cfg.fitW||9)/(2*Math.tan(17*Math.PI/180)*asp),(cfg.fitH||0)/(2*Math.tan(17*Math.PI/180))),t=elapsed;
 cam.position.set(0,2.2*(cfg.d/13),d);cam.lookAt(0,cfg.lookY,0);
 if(S3.auto&&cfg.auto)S3.rotY+=.0035;
 S3.root.rotation.y=S3.rotY;S3.root.rotation.x=S3.rotX;
 S3.floor.position.y=cfg.floorY;S3.floor.scale.setScalar(cfg.floorR);S3.ring.position.y=cfg.floorY+.006;S3.ring.scale.setScalar(cfg.floorR);
 S3.upd(t);S3.r.render(S3.sc,cam);
 // 2D labels (projected)
 S3.root.updateMatrixWorld(true);
 const oc=S3.ov.getContext('2d'),dp=S3.dpr||1;oc.setTransform(dp,0,0,dp,0,0);oc.clearRect(0,0,w,H);
 if(S3.labels.length){const wd=w>=544;oc.fillStyle=themeColor('--scene-ink','#54283b');oc.font='800 '+(wd?13:11)+'px Arial Narrow,Arial,sans-serif';oc.textAlign='center';
  S3.labels.forEach(l=>{const p=new THREE.Vector3(l.x,l.y,0).applyMatrix4(S3.root.matrixWorld).project(cam);oc.fillText(wd?l.t:l.t.split(' ')[0],(p.x*.5+.5)*w,(-p.y*.5+.5)*H+4);});}
 return H;
}

function drawNuclearAuto(w,h){
 if(!s3Ready())return (['eye','opticalDevices','interference','diffraction'].includes(active)?drawAddedModel(w,h):drawNuclearScene(w,h));
 const v=values,ink=themeColor('--scene-ink','#54283b'),muted=themeColor('--scene-muted','#885d70'),accent=themeColor('--ui-accent-strong','#bd5a87'),bg=themeColor('--scene-bg','#fff7fa'),panel=themeColor('--scene-panel','rgba(255,250,253,.94)'),grid=themeColor('--scene-grid','rgba(160,120,140,.28)');
 const PRO=['#f59ab6','#a83a62'],NEU=['#a9c8dd','#4d7894'],ELE=['#9aeaee','#1f8a99'],GOOD='#3f9b6a',BAD='#c4455d';
 const L=readoutLayout(w),top=L.bottom+6,wide=w>=544;
 const key=active+'|'+catalog[active].params.map(p=>values[p.key]).join(',')+'|'+(values.opticalDevice||'');
 if(S3.key!==key){const first=!S3.key||S3.key.split('|')[0]!==active;S3.key=key;s3Build();if(first){S3.rotY=S3.cfg.rotY;S3.rotX=.16;S3.auto=!!S3.cfg.auto;}}
 const act=active,cfg=S3.cfg;
 let band=cfg.band;if((act==='atomStructure'||act==='isotopes')&&!wide)band=30;
 ctx.save();ctx.clearRect(0,0,w,h);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 const txt=(t,x,y,size=12,color=muted,weight=700,align='left')=>{ctx.save();ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial Narrow,Arial,sans-serif';ctx.textAlign=align;ctx.fillText(t,x,y);ctx.restore();};
 const card=(x,y,ww,hh,r=12)=>{ctx.save();ctx.fillStyle=panel;ctx.strokeStyle=grid;ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(x,y,ww,hh,r);ctx.fill();ctx.stroke();ctx.restore();};
 const dot=(x,y,c)=>{ctx.save();const g=ctx.createRadialGradient(x-2,y-2,1,x,y,7);g.addColorStop(0,'#fff');g.addColorStop(.35,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill();ctx.restore();};
 const legend=(x,y,c,label)=>{dot(x+6,y-4,c);txt(label,x+17,y,12,ink,700);ctx.save();ctx.font='700 12px Arial Narrow,Arial,sans-serif';const tw=ctx.measureText(label).width;ctx.restore();return tw+34;};
 const chip=(xr,y,label,c)=>{ctx.save();ctx.font='700 12px Arial Narrow,Arial,sans-serif';const tw=ctx.measureText(label).width;ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(xr-tw-20,y-14,tw+20,22,11);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(label,xr-tw-10,y+2);ctx.restore();};
 const fmt=(n,d=1)=>Number(n).toFixed(d).replace('.',',');
 const aTop=top,aBot=h-8;
 if(act==='atomStructure'||act==='isotopes'){
  const iso=act==='isotopes',Z=Math.max(1,Math.round(iso?v.zIso:v.protons)),N=Math.max(0,Math.round(iso?v.nIso:v.neutrons)),E=iso?Z:Math.max(0,Math.round(v.electrons)),A=Z+N,sym=ELEMENT_SYMBOLS[Math.min(118,Z)-1]||'?',charge=Z-E;
  if(wide){const x=12,y=top+4;card(x,y,128,124,14);txt(String(A),x+14,y+38,18,accent,800);txt(String(Z),x+14,y+108,18,accent,800);txt(sym,x+72,y+86,sym.length>1?56:64,ink,800,'center');
   txt((iso?'Изотоп ':'Нуклид ')+sym+'-'+A,x,y+146,13,ink,800);txt(charge===0?'атом нейтрален':(charge>0?'ион: заряд +'+charge:'ион: заряд −'+(-charge)),x,y+164,12,charge===0?GOOD:BAD,700);let ly=y+190;[[PRO,'протоны  '+Z],[NEU,'нейтроны  '+N],[ELE,'электроны  '+E]].forEach(([c,l])=>{legend(x,ly,c,l);ly+=20;});}
  else{let x=12;const y=h-10;x+=legend(x,y,PRO,'p '+Z);x+=legend(x,y,NEU,'n '+N);x+=legend(x,y,ELE,'e '+E);txt(sym+'-'+A+(charge===0?' · нейтрален':' · заряд '+(charge>0?'+':'−')+Math.abs(charge)),w-12,y,12,ink,800,'right');}
  txt('потяни, чтобы повернуть',w-12,top+12,11,muted,600,'right');
 }
 if(act==='radioactivity'){
  const T=Math.max(.01,v.half),N0=v.n0,t=v.timeR,Nt=N0*Math.pow(.5,t/T),remain=Math.round(100*Nt/N0);
  const gx=w*(wide?.52:.5),gW=w-gx-12,gY=top+4,gH=h-top-14,pl=34,pb=24,pw=gW-pl-8,ph=gH-pb-6,tmax=Math.max(4*T,t*1.05),X=tt=>gx+pl+tt/tmax*pw,Y=n=>gY+6+ph-n/N0*ph;
  card(gx-2,gY-4,gW+4,gH+8,14);
  ctx.save();ctx.strokeStyle=muted;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(gx+pl,gY+6);ctx.lineTo(gx+pl,gY+6+ph);ctx.lineTo(gx+pl+pw,gY+6+ph);ctx.stroke();ctx.restore();
  [['N₀',1],['½',.5],['¼',.25],['⅛',.125]].forEach(([l,f])=>{const yy=Y(N0*f);ctx.save();ctx.strokeStyle=grid;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(gx+pl,yy);ctx.lineTo(gx+pl+pw,yy);ctx.stroke();ctx.restore();txt(l,gx+pl-5,yy+4,11,muted,700,'right');});
  for(let k=1;k*T<=tmax&&k<=6;k++){const xx=X(k*T);ctx.save();ctx.strokeStyle=grid;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(xx,gY+6);ctx.lineTo(xx,gY+6+ph);ctx.stroke();ctx.restore();if((wide||k<=3)&&Math.abs(xx-X(t))>26)txt(k===1?'T½':k+'T½',xx,gY+6+ph+15,11,muted,700,'center');}
  ctx.save();ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.lineJoin='round';ctx.beginPath();for(let i=0;i<=80;i++){const tt=tmax*i/80,xx=X(tt),yy=Y(N0*Math.pow(.5,tt/T));i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();ctx.restore();
  const px=X(t),py=Y(Nt);ctx.save();ctx.strokeStyle=ink;ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,gY+6+ph);ctx.stroke();ctx.fillStyle='#e0a13c';ctx.strokeStyle=ink;ctx.beginPath();ctx.arc(px,py,6,0,7);ctx.fill();ctx.stroke();ctx.restore();
  txt('N(t) = '+Math.round(Nt),Math.min(px+8,gx+gW-70),Math.max(py-8,gY+16),12,ink,800);txt('t = '+t+' с',px,gY+6+ph+15,11,ink,800,'center');
  txt(wide?'Не распалось: '+remain+' из 100 ядер':'Осталось '+remain+' из 100',12,top+16,12,ink,800);
 }
 if(act==='nuclearEnergy'){
  const A=Math.max(1,Math.round(v.aN)),dm=v.dm,Eb=dm*931.5,frac=Math.min(.4,.05+dm/.2*.3),by=h-74,bx=12+104,bw=w-24-104;
  txt('свободные нуклоны',w*.2,top+14,12,muted,700,'center');txt('связанное ядро',w*.8,top+14,12,muted,700,'center');txt('Eсв',w/2,top+(h-top-band)/2-14,14,accent,800,'center');
  txt('Σm нуклонов',12,by+11,12,ink,700);ctx.fillStyle=NEU[0];ctx.beginPath();ctx.roundRect(bx,by,bw,13,6);ctx.fill();
  txt('m ядра',12,by+31,12,ink,700);ctx.fillStyle=PRO[0];ctx.beginPath();ctx.roundRect(bx,by+20,bw*(1-frac),13,6);ctx.fill();
  ctx.save();ctx.fillStyle='rgba(227,154,77,.35)';ctx.strokeStyle='#e39a4d';ctx.setLineDash([3,3]);ctx.beginPath();ctx.roundRect(bx+bw*(1-frac),by+20,bw*frac,13,6);ctx.fill();ctx.stroke();ctx.restore();
  txt('Δm',bx+bw*(1-frac/2),by+30,11,'#8c5320',800,'center');txt('Eсв = '+fmt(Eb,2)+' МэВ  ·  Eсв/A = '+fmt(Eb/A,2)+' МэВ/нуклон',12,by+54,13,ink,800);
 }
 if(act==='nuclearReactions'){
  const AL=Math.round(v.aLeft),AR=Math.round(v.aRight),ZL=Math.round(v.zLeft),ZR=Math.round(v.zRight),okA=AL===AR,okZ=ZL===ZR,by=h-56,half=(w-34)/2;
  txt('до:  A = '+AL+',  Z = '+ZL,w*.22,top+16,13,ink,800,'center');txt('после:  A = '+AR+',  Z = '+ZR,w*.78,top+16,13,ink,800,'center');
  [['ΣA',AL,AR,okA,12],['ΣZ',ZL,ZR,okZ,22+half]].forEach(([n,l,r,ok,x])=>{ctx.save();ctx.fillStyle=ok?'rgba(63,155,106,.14)':'rgba(196,69,93,.14)';ctx.strokeStyle=ok?GOOD:BAD;ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(x,by,half,44,12);ctx.fill();ctx.stroke();ctx.restore();txt(n+':  '+l+(ok?'  =  ':'  ≠  ')+r,x+14,by+27,15,ink,800);txt(wide?(ok?'сохраняется ✓':'не сохраняется ✗'):(ok?'✓':'✗'),x+half-12,by+27,wide?13:17,ok?GOOD:BAD,800,'right');});
 }
 if(act==='chainReaction'){
  const gens=Math.max(1,Math.min(10,Math.round(v.generations))),k=v.multiplication,reg=k>1.001?['k > 1 · лавинообразный рост',BAD]:(k<.999?['k < 1 · цепь затухает',muted]:['k = 1 · стационарный режим',GOOD]),last=Math.pow(k,gens-1);
  txt('Поколений: '+gens+'  ·  k = '+fmt(k,1)+(wide?'  ·  нейтронов в последнем: ≈ '+(last>=100?Math.round(last):fmt(last,1)):''),12,h-18,13,ink,800);chip(w-12,h-18,wide?reg[0]:reg[0].split(' · ')[0],reg[1]);
 }
 if(act==='nuclearPower'){
  const P=Math.max(10,v.thermalN),eta=Math.max(10,Math.min(50,v.effN))/100,Pe=P*eta,loss=P-Pe,sy=h-46,pe=Math.max(.06,eta),bw=w-24;
  ctx.fillStyle='rgba(227,154,77,.92)';ctx.beginPath();ctx.roundRect(12,sy,bw,18,9);ctx.fill();ctx.fillStyle=GOOD;ctx.beginPath();ctx.roundRect(12,sy,bw*pe,18,9);ctx.fill();
  txt('Pэл '+fmt(Pe,0)+' МВт',20,sy+13,12,'#fff',800);if(bw*(1-pe)>110)txt('потери '+fmt(loss,0)+' МВт',12+bw-8,sy+13,12,'#fff',800,'right');
  txt('Pтепл = '+P+' МВт  ·  КПД η = '+Math.round(eta*100)+'%',12,sy+38,13,ink,800);
 }
 if(typeof s3OverlayOptics==='function')s3OverlayOptics(act,{txt,chip,fmt,ink,muted,GOOD,BAD,w,h,top,wide,v});
 ctx.restore();
 s3Frame(w,h,top,band);
}

/* ===== LABEGE 3D optics: eye, optical devices, interference, diffraction ===== */
function wl2c(nm){let r=0,g=0,b=0;if(nm<440){r=-(nm-440)/60;b=1}else if(nm<490){g=(nm-440)/50;b=1}else if(nm<510){g=1;b=-(nm-510)/20}else if(nm<580){r=(nm-510)/70;g=1}else if(nm<645){r=1;g=-(nm-645)/65}else{r=1}
 const f=nm<420?.35+.65*(nm-380)/40:(nm>680?.35+.65*(780-nm)/100:1);return new THREE.Color(Math.pow(r*f,.75),Math.pow(g*f,.75),Math.pow(b*f,.75));}
function s3Beam(parent,a,b,r,color,op=.9){const d=new THREE.Vector3().subVectors(b,a),len=d.length();if(len<1e-4)return null;S3.g.beam=S3.g.beam||new THREE.CylinderGeometry(1,1,1,8);const m=new THREE.Mesh(S3.g.beam,new THREE.MeshBasicMaterial({color,transparent:true,opacity:op}));m.userData.own=true;m.scale.set(r,len,r);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());parent.add(m);return m;}
function s3VArrow(parent,x,y0,y1,color,op=1,z=0){const g=new THREE.Group(),dir=Math.sign(y1-y0)||1,L=Math.max(.06,Math.abs(y1-y0)),sl=Math.max(.01,L-.22),mt=new THREE.MeshPhysicalMaterial({color,roughness:.3,clearcoat:1,transparent:op<1,opacity:op});
 const sh=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,sl,12),mt);sh.position.y=dir*sl/2;sh.userData.own=true;const hd=new THREE.Mesh(new THREE.ConeGeometry(.15,.28,16),mt);hd.position.y=dir*(L-.14);if(dir<0)hd.rotation.z=Math.PI;
 sh.castShadow=hd.castShadow=op>=1;g.add(sh,hd);g.position.set(x,y0,z);parent.add(g);return g;}
function s3Lens(parent,x,R,th=.3){const g=new THREE.Group(),m=new THREE.Mesh(S3.g.sph,new THREE.MeshPhysicalMaterial({color:0xcfeaf5,roughness:.05,clearcoat:1,transparent:true,opacity:.4}));m.userData.own=true;m.scale.set(th,R,R*.9);g.add(m);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(R,.06,12,48),S3.m.copper);ring.rotation.y=Math.PI/2;ring.castShadow=true;g.add(ring);g.position.set(x,0,0);parent.add(g);return g;}
function s3Rays(parent,lx,fu,ox,oy,xEnd,col,op=.95,r=.034){ // ray1 parallel->focus, ray2 through centre
 const P=(x,y)=>new THREE.Vector3(x,y,0);
 s3Beam(parent,P(ox,oy),P(lx,oy),r,col,op);const s1=-oy/fu;s3Beam(parent,P(lx,oy),P(xEnd,oy+s1*(xEnd-lx)),r,col,op);
 s3Beam(parent,P(ox,oy),P(lx,0),r,col,op);const s2=-oy/(lx-ox);s3Beam(parent,P(lx,0),P(xEnd,s2*(xEnd-lx)),r,col,op);}
function s3Image(f,d,h){const inv=1/f-1/d,di=Math.abs(inv)<1e-6?(inv<0?-999:999):1/inv;return{di,m:-di/d,ih:-di/d*h};}

function s3BuildOptics0(id,cfg,v){
 const rt=new THREE.Group(),M=S3.m,P=(x,y,z=0)=>new THREE.Vector3(x,y,z);
 S3.root.add(rt);
 if(id==='eye'){
  const d=Math.max(1,v.doEye),f=Math.max(.5,v.fEye),di=1/(1/f-1/Math.max(f+.01,d)),k=1.1875,xl=.15,xr=xl+2.4*k,Lr=2.4;
  Object.assign(cfg,{d:11,floorY:-2.4,floorR:5.5,band:42,rotY:0,lookY:0,fitW:11,shift:0,cx:-1.3,fitH:5.5});
  const dist=4.2+2.6*Math.log(d/15)/Math.log(200/15),ox=-dist,tipY=.6,eye=new THREE.Group();eye.position.set(1.4-.0,0,0);rt.add(eye);
  const gl=new THREE.MeshPhysicalMaterial({color:0xeef6fb,roughness:.1,clearcoat:1,transparent:true,opacity:.38,side:THREE.DoubleSide});
  const ball=new THREE.Mesh(S3.g.sph,gl);ball.scale.setScalar(1.6);ball.castShadow=true;eye.add(ball);
  const vit=new THREE.Mesh(S3.g.sph,new THREE.MeshPhysicalMaterial({color:0xbfe3f2,roughness:.2,transparent:true,opacity:.15}));vit.userData.own=true;vit.scale.setScalar(1.55);eye.add(vit);
  const cor=new THREE.Mesh(new THREE.SphereGeometry(1.0,32,20,0,Math.PI*2,0,.9),new THREE.MeshPhysicalMaterial({color:0xdff3fb,roughness:.05,clearcoat:1,transparent:true,opacity:.42,side:THREE.DoubleSide}));cor.userData.own=true;cor.rotation.z=Math.PI/2;cor.position.x=-1.2+.25-.0;eye.add(cor);
  const iris=new THREE.Mesh(new THREE.RingGeometry(.22,.85,40),new THREE.MeshStandardMaterial({color:0x7a5a9a,roughness:.4,side:THREE.DoubleSide}));iris.userData.own=true;iris.rotation.y=Math.PI/2;iris.position.x=xl-1.4-.05;eye.add(iris);
  const lens=new THREE.Mesh(S3.g.sph,new THREE.MeshPhysicalMaterial({color:0xd4ecf7,roughness:.05,clearcoat:1,transparent:true,opacity:.6}));lens.userData.own=true;lens.scale.set(.22,.62,.55);lens.position.x=xl-1.4+.12;lens.castShadow=true;eye.add(lens);
  const ret=new THREE.Mesh(new THREE.SphereGeometry(1.58,40,24,0,Math.PI*2,0,.95),new THREE.MeshStandardMaterial({color:0xd96a8a,roughness:.5,side:THREE.DoubleSide}));ret.userData.own=true;ret.rotation.z=-Math.PI/2;eye.add(ret);
  const nerve=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,1.0,20),new THREE.MeshStandardMaterial({color:0xe0a96a,roughness:.5}));nerve.userData.own=true;nerve.rotation.z=Math.PI/2;nerve.position.x=2.05;nerve.castShadow=true;eye.add(nerve);
  // предмет, лучи, изображение (мировые координаты: линза в x=xl)
  s3VArrow(rt,ox,-tipY*.9,tipY,0xe8467d,1);
  const imX=xl+Math.max(.5,Math.min(Lr+1.6,di))*k,imTipY=-tipY*(imX-xl)/(dist+xl),yRet=-tipY*(xr-xl)/(dist+xl);
  const col=0xf59a1b;s3Beam(rt,P(ox,tipY),P(xl,tipY),.04,col);s3Beam(rt,P(xl,tipY),P(imX,imTipY),.04,col);s3Beam(rt,P(ox,tipY),P(xl,0),.04,col);s3Beam(rt,P(xl,0),P(imX,imTipY),.04,col);
  const ball2=s3Ball(rt,M.G,.08,imX,imTipY,0);ball2.add(s3Sprite(S3.tex.gold,9,.8));
  const diff=di-Lr,sharp=Math.abs(diff)<.12;
  if(!sharp){const blur=new THREE.Mesh(new THREE.CircleGeometry(Math.min(.8,.12+Math.abs(diff)*.3),28),new THREE.MeshBasicMaterial({color:0xe0a03a,transparent:true,opacity:.45,side:THREE.DoubleSide}));blur.userData.own=true;blur.rotation.y=Math.PI/2;blur.position.set(xr-.03,yRet,0);rt.add(blur);}
  cfg.eye={di,sharp,diff,Lr};
  S3.labels.push({x:xl-1.35-.5,y:.95,t:'роговица'},{x:xl-1.2,y:-1.0,t:'хрусталик'},{x:xr-.1,y:-1.0,t:'сетчатка'},{x:ox,y:-1.15,t:'предмет'});
  S3.upd=t=>{ball2.scale.setScalar(.08*(1+.2*Math.sin(t*4)));};
  return true;
 }
 if(id==='opticalDevices'){
  const dev=v.opticalDevice||'magnifier',f=Math.max(.5,v.fLens),d=Math.max(.6,v.dObj),u=.24,fu=f*u;
  Object.assign(cfg,{d:12,floorY:-2.2,floorR:7.5,band:46,rotY:.08,lookY:0,fitW:19,shift:0,cx:0});cfg.dev={dev,f,d};
  const oh=.55,col1=0xf0a83a;
  if(dev==='magnifier'){
   const ox=-d*u,im=s3Image(f,d,oh),ix=im.di*u;s3Lens(rt,0,1.15);
   const hd=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,1.5,14),M.copper);hd.position.y=-1.9;hd.castShadow=true;rt.add(hd);
   s3VArrow(rt,ox,0,oh,0xe8467d);s3Rays(rt,0,fu,ox,oh,7,col1);cfg.cx=(7-d*u)/2;cfg.fitW=7+d*u+3;cfg.fitH=cfg.dev.far?5:Math.max(5.5,(Math.abs(im.ih)+1.4)*2);if(im.di<0&&!cfg.dev.far){cfg.cx=(7+Math.min(-d*u,im.di*u))/2;cfg.fitW=7-Math.min(-d*u,im.di*u)+3;}
   cfg.dev.virtual=im.di<0;cfg.dev.far=Math.abs(ix)>9||Math.abs(im.di)>=999;
   if(!cfg.dev.far){if(im.di<0){s3VArrow(rt,ix,0,im.ih,0xe8467d,.4);s3Beam(rt,P(0,oh),P(ix,im.ih),.012,col1,.45);s3Beam(rt,P(0,0),P(ix,im.ih),.012,col1,.45);}else s3VArrow(rt,ix,0,im.ih,0x2fc4d6,.95);}
   S3.labels.push({x:ox,y:-.5,t:'предмет'},{x:0,y:-1.35,t:'лупа'});if(!cfg.dev.far)S3.labels.push({x:ix,y:Math.min(0,im.ih)-.5,t:im.di<0?'мнимое':'действительное'});
  }else if(dev==='microscope'){
   const x1=-2.6,ox=x1-d*u,im=s3Image(f,d,oh),fe=4,fue=fe*u;s3Lens(rt,x1,.75,.22);
   s3VArrow(rt,ox,0,oh,0xe8467d);cfg.dev.ok=d>f+.01&&(x1+im.di*u)<5;
   let x2=3.2;if(cfg.dev.ok){const ix=x1+im.di*u;x2=Math.max(ix+.6,x1+2.2);s3Rays(rt,x1,fu,ox,oh,ix+.01,col1);
    s3VArrow(rt,ix,0,im.ih,0x2fc4d6,.9);const tipX=ix,tipY=im.ih;
    const lx=x2;s3Beam(rt,P(tipX,tipY),P(lx,tipY),.02,col1);const sl=-tipY/fue;s3Beam(rt,P(lx,tipY),P(lx+4,tipY+sl*4),.02,col1);s3Beam(rt,P(tipX,tipY),P(lx,0),.02,col1);s3Beam(rt,P(lx,0),P(lx+4,-tipY/(lx-tipX)*4),.02,col1);}
   s3Lens(rt,x2,.95,.26);
   const tube=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,Math.max(.5,x2-x1),36,1,true),M.glass);tube.userData.own=false;tube.rotation.z=Math.PI/2;tube.position.x=(x1+x2)/2;rt.add(tube);
   cfg.cx=(ox+x2+4)/2;cfg.fitW=x2+4-ox+3;S3.labels.push({x:ox,y:-.5,t:'предмет'},{x:x1,y:-1.25,t:'объектив'},{x:x2,y:-1.45,t:'окуляр'});
  }else if(dev==='telescope'){
   const fo=Math.max(1,f)*.3,fe=fo/5,xo=-4.2,xf=xo+fo,xe=xf+fe,s=.12,yf=-fo*s,hs=[-.6,0,.6];
   s3Lens(rt,xo,1.15,.28);s3Lens(rt,xe,.5,.2);
   const tube=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,xe-xo,36,1,true),M.glass);tube.userData.own=false;tube.rotation.z=Math.PI/2;tube.position.x=(xo+xe)/2;rt.add(tube);
   hs.forEach(h=>{s3Beam(rt,P(xo-4.2,h+s*4.2),P(xo,h),.02,col1);const sl=(yf-h)/fo;s3Beam(rt,P(xo,h),P(xf,yf),.02,col1);const ye=yf+sl*fe;s3Beam(rt,P(xf,yf),P(xe,ye),.02,col1);const csl=-yf/fe;s3Beam(rt,P(xe,ye),P(xe+4.5,ye+csl*4.5),.02,col1);});
   const st=s3Ball(rt,M.G,.12,xo-4.9,.9,0);st.add(s3Sprite(S3.tex.gold,5,.8));
   cfg.cx=(xo-5.5+xe+4.5)/2;cfg.fitW=xe+4.5-xo+5.5+3;cfg.dev.G=fo/fe;S3.labels.push({x:xo,y:-1.6,t:'объектив'},{x:xe,y:-1.1,t:'окуляр'},{x:xo-4.4,y:.1,t:'далёкий объект'});
  }else{
   const ox=-d*u,im=s3Image(f,d,oh),ix=im.di*u;cfg.dev.ok=d>f+.01&&ix<9;
   s3Lens(rt,0,.95,.26);s3VArrow(rt,ox,0,oh,0xe8467d);
   const bx=cfg.dev.ok?Math.max(1.2,ix):3,body=new THREE.Mesh(new THREE.BoxGeometry(bx+1,2.2,2.2),new THREE.MeshPhysicalMaterial({color:0x4b3f55,roughness:.4,clearcoat:.6,transparent:true,opacity:.28}));body.userData.own=true;body.position.x=bx/2-.0+.1;rt.add(body);
   const sen=new THREE.Mesh(new THREE.BoxGeometry(.06,1.8,1.8),new THREE.MeshStandardMaterial({color:0x9fc4e0,emissive:0x305a78,emissiveIntensity:.4,roughness:.3}));sen.userData.own=true;sen.position.x=bx;rt.add(sen);
   if(cfg.dev.ok){s3Rays(rt,0,fu,ox,oh,ix,col1);s3VArrow(rt,ix,0,im.ih,0x2fc4d6,1);}
   cfg.cx=(ox+bx)/2;cfg.fitW=bx-ox+4;S3.labels.push({x:ox,y:-.5,t:'предмет'},{x:0,y:-1.5,t:'объектив'},{x:bx,y:-1.4,t:'матрица'});
  }
  S3.upd=t=>{};return true;
 }
 if(id==='interference'){
  const lam=v.lambdaI,del=v.pathI,r=del/lam,phi=2*Math.PI*r,I=Math.pow(Math.cos(phi/2),2),c=wl2c(lam);
  Object.assign(cfg,{d:12,floorY:-3.9,floorR:6.6,band:62,rotY:.12,lookY:-.3,fitW:15.5,shift:0,cx:.4});cfg.itf={r,I};
  const N=72,X0=-5,X1=4.2,lamD=2.0+(lam-400)/300*1.2,kk=2*Math.PI/lamD,amp=.5,beads=(y0,col)=>{const a=[];for(let i=0;i<N;i++){const m=s3Ball(rt,col,.095,X0+(X1-X0)*i/(N-1),y0,0);a.push(m);}return a;};
  const mA=new THREE.MeshPhysicalMaterial({color:0xe8467d,roughness:.3,clearcoat:1}),mB=new THREE.MeshPhysicalMaterial({color:0x2fc4d6,roughness:.3,clearcoat:1}),mS=new THREE.MeshPhysicalMaterial({color:c,roughness:.25,clearcoat:1,emissive:c,emissiveIntensity:.35});[mA,mB,mS].forEach(m=>m.userData.own=true);
  const A=beads(1.9,mA),B=beads(.15,mB),S=beads(-1.9,mS);
  [[1.9,'волна 1'],[.15,'волна 2'],[-1.9,'сумма']].forEach(([y,t])=>S3.labels.push({x:X0-.3,y:y+.55,t}));
  const scr=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,.1,48),new THREE.MeshStandardMaterial({color:0xf8e9f0,roughness:.5}));scr.userData.own=true;scr.rotation.z=Math.PI/2;scr.position.set(6.0,-1.9,0);scr.castShadow=true;rt.add(scr);
  const spot=new THREE.Mesh(new THREE.CircleGeometry(1.15,40),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.12+.88*I}));spot.userData.own=true;spot.rotation.y=Math.PI/2;spot.position.set(5.9,-1.9,0);rt.add(spot);
  const gl=s3Sprite(S3.tex.gold,.8+2.4*I,.2+.6*I);gl.material.color.copy(c);gl.position.set(5.6,-1.9,0);rt.add(gl);S3.labels.push({x:6.0,y:-3.35,t:'экран'});
  S3.upd=t=>{const w=3.2;for(let i=0;i<N;i++){const x=X0+(X1-X0)*i/(N-1),a=amp*Math.sin(kk*x-w*t),b=amp*Math.sin(kk*x-w*t-phi);A[i].position.y=1.9+a;B[i].position.y=.15+b;S[i].position.y=-1.9+a+b;}};
  return true;
 }
 if(id==='diffraction'){
  const lam=v.lambdaD/1000,a=v.slitD,ratio=lam/a,c=wl2c(v.lambdaD);cfg.dif={ratio,th:ratio<1?Math.asin(ratio)*180/Math.PI:null};
  Object.assign(cfg,{d:12,floorY:-3.1,floorR:6.4,band:46,rotY:.5,lookY:-.1,fitW:13.5,fitH:6.2,shift:0,cx:-1.9});
  const g=Math.max(.25,Math.min(3.4,.25+a*.6)),px=-1,sx=2.2,L=sx-px;
  const plateM=new THREE.MeshPhysicalMaterial({color:0x4b3f55,roughness:.4,clearcoat:.6});
  const ht=2.4-g/2;[1,-1].forEach(sg=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.3,ht,3),plateM);b.position.set(px,sg*(g/2+ht/2),0);b.castShadow=true;rt.add(b);});
  const sp=.55+(v.lambdaD-400)/300*.55,pl=[];for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.025,3.3,1.9),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.3}));m.userData.own=true;rt.add(m);pl.push(m);}
  // экран с картиной
  const cv=document.createElement('canvas');cv.width=8;cv.height=256;const g2=cv.getContext('2d'),col=c;
  for(let py=0;py<256;py++){const y=2.3-(py/255)*4.6,th=Math.atan2(y,L),beta=Math.PI*a*Math.sin(th)/lam,sinc=Math.abs(beta)<1e-6?1:Math.sin(beta)/beta,I=sinc*sinc,e=Math.pow(I,.42);g2.fillStyle='rgb('+Math.round(255*Math.min(1,col.r*e+.06*(1-e)))+','+Math.round(255*Math.min(1,col.g*e+.04*(1-e)))+','+Math.round(255*Math.min(1,col.b*e+.07*(1-e)))+')';g2.fillRect(0,py,8,1);}
  const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;
  const scr=new THREE.Mesh(new THREE.BoxGeometry(.08,4.6,2.6),[new THREE.MeshStandardMaterial({color:0x2a2030}),new THREE.MeshBasicMaterial({map:tex}),new THREE.MeshStandardMaterial({color:0x2a2030}),new THREE.MeshStandardMaterial({color:0x2a2030}),new THREE.MeshStandardMaterial({color:0x2a2030}),new THREE.MeshStandardMaterial({color:0x2a2030})]);
  scr.position.set(sx,0,0);scr.castShadow=true;rt.add(scr);scr.userData.own=true;
  // конус главного максимума
  const th1=ratio<1?Math.asin(ratio):1.25,wl=Math.min(2.3,L*Math.tan(th1)),sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(L,wl);sh.lineTo(L,-wl);sh.closePath();
  const wedge=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.2,side:THREE.DoubleSide}));wedge.userData.own=true;wedge.position.set(px,0,0);rt.add(wedge);
  S3.labels.push({x:px,y:2.55,t:'щель'},{x:sx,y:-2.65,t:'экран'},{x:px-4,y:-2.5,t:'плоская волна'});
  S3.upd=t=>{pl.forEach((m,i)=>{const x=-6+(((t*1.1+i*sp)%(7*sp)))*1;m.position.set(Math.min(x,px-.3),0,0);m.visible=x<px-.3;m.material.opacity=.26*(1-Math.max(0,(x+6)/(7*sp+.01)-.7)/.3);});};
  return true;
 }
 return false;
}

function s3OverlayOptics(act,H){
 const {txt,chip,fmt,ink,muted,GOOD,BAD,w,h,top,wide,v}=H,cfg=S3.cfg;
 if(act==='eye'&&cfg.eye){const e=cfg.eye,lab=e.sharp?'изображение на сетчатке: видно резко':(e.diff<0?'изображение перед сетчаткой: размыто (как при близорукости)':'изображение за сетчаткой: размыто (как при дальнозоркости)');
  txt('до изображения '+fmt(e.di,2)+' см  ·  до сетчатки '+fmt(e.Lr,1)+' см',12,h-30,13,ink,800);chip(w-12,h-12,wide?lab:(e.sharp?'резко':(e.diff<0?'перед сетчаткой':'за сетчаткой')),e.sharp?GOOD:BAD);}
 if(act==='opticalDevices'&&cfg.dev){const q=cfg.dev,names={magnifier:'Лупа',microscope:'Микроскоп',telescope:'Телескоп',camera:'Фотоаппарат'};
  let line='',tip='';
  if(q.dev==='magnifier'){line='Лупа  ·  Γ ≈ 25 см / F = '+fmt(25/q.f,2);tip=q.far?'предмет у фокуса: изображение очень далеко':(q.virtual?'предмет внутри фокуса: мнимое увеличенное':'предмет за фокусом: действительное');}
  else if(q.dev==='microscope'){line='Микроскоп  ·  F объектива = '+fmt(q.f,1)+' см';tip=q.ok?'объектив даёт увеличенное промежуточное изображение':'предмет нужно поставить дальше фокуса объектива';}
  else if(q.dev==='telescope'){line='Телескоп  ·  Γ = Fоб / Fок = '+fmt(q.G,1);tip='параллельные лучи от далёкого объекта';}
  else{line='Фотоаппарат  ·  F = '+fmt(q.f,1)+' см';tip=q.ok?'на матрице действительное перевёрнутое изображение':'предмет ближе фокуса: резкого снимка нет';}
  txt(line,12,h-30,13,ink,800);if(wide)chip(w-12,h-30,tip,q.ok===false||q.far?BAD:GOOD);else txt(tip,12,h-12,12,muted,700);}
 if(act==='interference'&&cfg.itf){const r=cfg.itf.r,I=cfg.itf.I,k=Math.round(r),nearMax=Math.abs(r-k)<.12,nearMin=Math.abs(r-Math.floor(r)-.5)<.12;
  const lab=nearMax?'Δ = '+k+'λ: максимум (волны усиливают друг друга)':nearMin?'Δ = ('+Math.floor(r)+'+½)λ: минимум (волны гасят друг друга)':'промежуточная освещённость';
  txt('Δ/λ = '+fmt(r,2)+'  ·  яркость на экране ≈ '+Math.round(I*100)+'% от максимума',12,h-44,13,ink,800);chip(w-12,h-14,wide?lab:(nearMax?'максимум':nearMin?'минимум':'между'),nearMax?GOOD:nearMin?BAD:muted);}
 if(act==='diffraction'&&cfg.dif){const d=cfg.dif,lab=d.th!==null?'sin θ₁ = λ/a = '+fmt(d.ratio,2)+'  →  θ₁ ≈ '+fmt(d.th,1)+'°':'λ ≥ a: свет расходится во все стороны';
  txt(lab,12,h-28,13,ink,800);txt(d.ratio>.5?'щель сравнима с длиной волны: дифракция сильная':'щель много шире волны: дифракция слабая',12,h-10,12,muted,700);}
}

function s3BuildOptics(id,cfg,v){const ok=s3BuildOptics0(id,cfg,v);if(ok){const cx=cfg.cx||0;S3.root.children[S3.root.children.length-1].position.x=-cx;S3.labels.forEach(l=>{l.x-=cx;});}return ok;}

Object.assign(labHints,{eye:'Хрусталик собирает лучи так, чтобы изображение попало на сетчатку. Меняй фокусное расстояние и смотри, когда изображение перестаёт быть резким.',opticalDevices:'Выбери прибор и меняй фокусное расстояние и положение предмета: лупа даёт мнимое увеличенное изображение, фотоаппарат ‑ действительное перевёрнутое.',interference:'Разность хода, равная целому числу длин волн, даёт максимум света, а полуцелому ‑ минимум.',diffraction:'Чем уже щель по сравнению с длиной волны, тем сильнее свет расходится за ней.'});
const drawAddedModel=(w,h)=>{
 const v=values,m=catalog[active],ink=themeColor('--scene-ink','#54283b'),muted=themeColor('--scene-muted','#885d70'),accent=themeColor('--ui-accent-strong','#bd5a87'),bg=themeColor('--scene-bg','#fff7fa'),panel=themeColor('--scene-panel','rgba(255,250,253,.94)'),grid=themeColor('--scene-grid','rgba(160,120,140,.18)');
 const W=w,H=h,cx=w*.5,cy=Math.max(h*.61,Math.min(h-70,145)),baseS=Math.max(38,Math.min(w*.28,h*.245));
 // Fixed scene scale: parameters alter the experiment, not the zoom.
 const S=baseS;
 ctx.save();ctx.clearRect(0,0,w,h);
 // Use the same quiet, theme-aware scene surface as the established LABEGE labs.
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 const label=(t,x,y,size=12,color=muted,weight=600)=>{ctx.save();ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial Narrow, Arial, sans-serif';ctx.textBaseline='alphabetic';ctx.fillText(t,x,y);ctx.restore();};
 const line=(x1,y1,x2,y2,color=accent,width=3)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
 const arrow=(x1,y1,x2,y2,t,color=accent)=>{line(x1,y1,x2,y2,color,2.5);const a=Math.atan2(y2-y1,x2-x1);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-10*Math.cos(a-.45),y2-10*Math.sin(a-.45));ctx.lineTo(x2-10*Math.cos(a+.45),y2-10*Math.sin(a+.45));ctx.closePath();ctx.fill();if(t)label(t,(x1+x2)/2+7,(y1+y2)/2-7,11,color,700);};
 const rounded=(x,y,ww,hh,r,fill,stroke=grid)=>{ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,ww,hh,r);ctx.fill();ctx.stroke();};
 const sphere=(x,y,r,c1=accent,c2='#57243f')=>{const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.22,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(65,35,55,.25)';ctx.stroke();};
 const box=(x,y,ww,hh,depth,c1='#d8a9be',c2='#98627f')=>{const d=depth;ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(x+ww,y);ctx.lineTo(x+ww+d,y-d*.55);ctx.lineTo(x+ww+d,y+hh-d*.55);ctx.lineTo(x+ww,y+hh);ctx.closePath();ctx.fill();ctx.fillStyle=c1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d,y-d*.55);ctx.lineTo(x+ww+d,y-d*.55);ctx.lineTo(x+ww,y);ctx.closePath();ctx.fill();const g=ctx.createLinearGradient(x,y,x,y+hh);g.addColorStop(0,'#fff');g.addColorStop(.25,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(x,y,ww,hh);ctx.strokeStyle='rgba(65,35,55,.35)';ctx.strokeRect(x,y,ww,hh);};
 const cylinder=(x,y,r,hh,color='#9fc4d5')=>{const g=ctx.createLinearGradient(x-r,y,x+r,y);g.addColorStop(0,'#547d95');g.addColorStop(.28,color);g.addColorStop(.7,'#eaf8ff');g.addColorStop(1,'#62879b');ctx.fillStyle=g;ctx.fillRect(x-r,y,r*2,hh);ctx.fillStyle='#e5f6ff';ctx.beginPath();ctx.ellipse(x,y,r,Math.max(5,r*.32),0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#7296a8';ctx.stroke();ctx.fillStyle='#5b8195';ctx.beginPath();ctx.ellipse(x,y+hh,r,Math.max(5,r*.32),0,0,Math.PI);ctx.fill();ctx.stroke();};
 const card=()=>{};
 
 const pulse=Math.sin(elapsed*2.2),vibrate=Math.sin(elapsed*4);
 // Each added lesson gets a distinct apparatus, not a generic icon.
 switch(active){
 case 'atomStructure':case 'isotopes':{
  const Z=Math.round(v.protons||v.zIso||6),N=Math.round(v.neutrons??v.nIso??8),E=Math.round(v.electrons??Z),R=S*.68;
  // 3D nucleus cluster with electron shells.
  const nucleons=Math.min(52,Math.max(1,Z+N));for(let i=0;i<nucleons;i++){const a=i*2.399,rr=Math.sqrt((i+.5)/nucleons)*R*.25;sphere(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,Math.max(4,S*.032),i<Math.round(nucleons*Z/Math.max(1,Z+N))?'#e8799c':'#79a9c7',i<Math.round(nucleons*Z/Math.max(1,Z+N))?'#8b3157':'#345d7d');}
  const shells=[2,8,18,32,32,18,8];let remaining=Math.min(E,118),electronIndex=0;for(let sh=0;sh<shells.length&&remaining>0;sh++){const count=Math.min(shells[sh],remaining),rx=R*(.23+sh*.105),ry=R*(.12+sh*.052);ctx.strokeStyle='rgba(130,105,145,.65)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,-.25,0,Math.PI*2);ctx.stroke();for(let j=0;j<count;j++){const a=j/count*Math.PI*2+elapsed*(.22+sh*.035),x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;sphere(x,y,Math.max(3.2,5-sh*.18),'#7bd0d5','#226d7a');electronIndex++;}remaining-=count;}
  label(active==='isotopes'?'ИЗОТОП · Z = '+Z:'СТРОЕНИЕ АТОМА · Z = '+Z,cx-S*.72,cy-R*.95,12,accent,700);
  label('ЯДРО: '+Z+' протонов · '+N+' нейтронов',cx-S*.72,cy+R*.9,11,ink,700);
  label('ЭЛЕКТРОНЫ: '+E,cx+S*.28,cy+R*.9,11,muted,700);
  arrow(cx+R*.48,cy-R*.22,cx+R*.72,cy-R*.42,'оболочка');
  break;}
 case 'radioactivity':{
  const T=Math.max(.01,v.half),N0=v.n0,Nt=N0*Math.pow(.5,v.timeR/T),count=Math.max(8,Math.min(72,Math.round(N0/140))),remain=Math.max(0,Math.round(count*Nt/N0));
  rounded(cx-S*.9,cy-S*.52,S*1.8,S*1.1,18,'rgba(235,225,238,.55)');for(let i=0;i<count;i++){const x=cx-S*.76+(i%7)*S*.25,y=cy-S*.32+Math.floor(i/7)*S*.17;sphere(x,y,7,i<remain?'#e6a45d':'#aab2bc',i<remain?'#9d552f':'#687482');}
  card('N₀ = '+N0+' ядер',22,h-60,150);card('N(t) ≈ '+Math.round(Nt)+' ядер',182,h-60,180);card('T½ = '+T+' с',w-150,h-60,128);
  arrow(cx-S*.5,cy+S*.68,cx+S*.5,cy+S*.68,'время распада');
  break;}
 case 'nuclearEnergy':case 'nuclearReactions':case 'chainReaction':case 'nuclearPower':{
  if(active==='nuclearEnergy'){const n=Math.max(4,Math.min(48,Math.round(v.aN/5))),glow=Math.max(.05,Math.min(1,v.dm/.2));sphere(cx,cy,Math.max(35,S*.38),'#e7a1ba','#853a60');for(let i=0;i<n;i++){const a=i*2.399,rr=Math.sqrt((i+.5)/n)*S*.27;sphere(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,Math.max(3,S*.025),i%2?'#79b4d2':'#f2c36f');}for(let j=0;j<Math.round(glow*8);j++){const a=elapsed*1.8+j*Math.PI/4;line(cx+Math.cos(a)*S*.35,cy+Math.sin(a)*S*.35,cx+Math.cos(a)*S*(.48+glow*.2),cy+Math.sin(a)*S*(.48+glow*.2),'#e7a15e',2);}}
  if(active==='nuclearReactions'){const leftN=Math.max(1,Math.min(28,Math.round(v.aLeft/10))),rightN=Math.max(1,Math.min(28,Math.round(v.aRight/10))),leftR=S*(.12+leftN*.008),rightR=S*(.12+rightN*.008);sphere(cx-S*.48,cy,leftR,'#e7a1ba');sphere(cx+S*.48,cy,rightR,'#83b7d0');for(let j=0;j<Math.min(16,leftN);j++){const a=j*2.399,rr=Math.sqrt((j+.5)/leftN)*leftR*.72,proton=j<Math.round(leftN*Math.min(1,v.zLeft/Math.max(1,v.aLeft)));sphere(cx-S*.48+Math.cos(a)*rr,cy+Math.sin(a)*rr,4,proton?'#e7a15e':'#78a9c7');}
  for(let j=0;j<Math.min(16,rightN);j++){const a=j*2.399,rr=Math.sqrt((j+.5)/rightN)*rightR*.72,proton=j<Math.round(rightN*Math.min(1,v.zRight/Math.max(1,v.aRight)));sphere(cx+S*.48+Math.cos(a)*rr,cy+Math.sin(a)*rr,4,proton?'#e7a15e':'#78a9c7');}
  arrow(cx-S*.2,cy,cx+S*.2,cy,'превращение');label('ΣA '+v.aLeft+' → '+v.aRight,cx-S*.75,cy+S*.58,11,ink,700);label('ΣZ '+v.zLeft+' → '+v.zRight,cx+S*.12,cy+S*.58,11,ink,700);}
  if(active==='chainReaction'){const levels=Math.max(1,Math.min(10,Math.round(v.generations))),k=v.multiplication,rowGap=S*1.02/Math.max(1,levels-1);for(let n=0;n<levels;n++){const cnt=Math.max(1,Math.min(18,Math.round(Math.pow(k,n)))),yy=cy-S*.5+n*rowGap;for(let j=0;j<cnt;j++){const xx=cx+(j-(cnt-1)/2)*Math.min(19,S*.16);sphere(xx,yy,Math.max(3.5,8-n*.35),'#e9a35e','#934d2b');if(n<levels-1&&j<9){const nextCount=Math.max(1,Math.min(18,Math.round(Math.pow(k,n+1))));for(let branch=0;branch<Math.min(2,nextCount);branch++){const nx=cx+(Math.min(nextCount-1,Math.max(0,j*2+branch))-(nextCount-1)/2)*Math.min(19,S*.16);line(xx,yy+7,nx,yy+rowGap-7,'#c78b68',1.1);}}}}label('Поколений: '+levels+' · k = '+k.toFixed(1),cx-S*.48,cy+S*.62,12,ink,700);}
  if(active==='nuclearPower'){const power=Math.max(10,v.thermalN),eta=Math.max(10,Math.min(50,v.effN))/100,flow=Math.min(1,power/3000),spin=.4+eta*4;box(cx-S*.82,cy-S*.12,S*.48,S*.72,17,'#b8c9d8','#718a9f');box(cx-S*.12,cy-S*.12,S*.48,S*.72,17,'#c6a5b7','#85627a');box(cx+S*.58,cy-S*.12,S*.35,S*.72,17,'#a7c7d1','#5c8492');for(let j=0;j<Math.round(2+flow*9);j++){const x=cx-S*.29+(elapsed*35+j*19)%(S*.55);sphere(x,cy+S*.18+Math.sin(elapsed*2+j)*S*.06,3,'#e7e0eb','#8b8492');}ctx.save();ctx.translate(cx+S*.38,cy+S*.22);ctx.rotate(elapsed*spin);for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);line(0,0,S*.16,0,'#8b8492',5);}ctx.restore();arrow(cx+S*.42,cy+S*.42,cx+S*.75,cy+S*.42,'Pэл');}
  break;}
 case 'density':{
  const tx=cx-S*.62,ty=cy-S*.48,tw=S*1.24,th=S*.92,vol=Math.max(.1,Math.min(10,v.vd)),mass=Math.max(.1,v.md);
  rounded(tx,ty,tw,th,18,'rgba(135,190,210,.08)','#86a9b8');
  const liquidH=th*(.18+.68*vol/10);ctx.fillStyle='rgba(86,174,207,.34)';ctx.fillRect(cx-S*.19,ty+th-liquidH,S*.38,liquidH);
  ctx.strokeStyle='#688da0';ctx.lineWidth=3;ctx.strokeRect(cx-S*.19,ty+th*.12,S*.38,th*.82);
  for(let j=0;j<10;j++){const yy=ty+th*.15+j*th*.075;line(cx-S*.19,yy,cx-S*.19+(j%2?S*.08:S*.13),yy,'#6b91a2',1.5);}
  const sampleR=Math.max(10,Math.min(S*.23,10+Math.sqrt(mass/20)*S*.22));sphere(cx,ty+th*.12+sampleR+8,sampleR,'#dcae91','#875b4c');
  label('МАССА '+mass.toFixed(1)+' кг',cx-S*.78,ty+th*.2,11,ink,700);label('ОБЪЁМ '+vol.toFixed(1)+' л',cx+S*.28,ty+th*.55,11,ink,700);break;}
case 'floating':{
  const tx=cx-S*.82,ty=cy-S*.48,tw=S*1.64,th=S*1.15,waterY=ty+th*.48,ratio=v.rhoBody/v.rhoLiquid;
  rounded(tx,ty,tw,th,16,'rgba(140,205,224,.12)','#83b6c8');
  const water=ctx.createLinearGradient(0,waterY,0,ty+th);water.addColorStop(0,'rgba(89,183,216,.48)');water.addColorStop(1,'rgba(44,111,159,.78)');ctx.fillStyle=water;ctx.fillRect(tx+4,waterY,tw-8,th*.49);line(tx+5,waterY,tx+tw-5,waterY,'#d9f5ff',2);
  const submerged=Math.max(.08,Math.min(1,ratio)),bw=S*.43,bh=S*.4,by=ratio<1?waterY-bh*(1-submerged):waterY+th*.18;
  box(cx-bw/2,by,bw,bh,14,'#e9b8a0','#9b6d5b');arrow(cx+bw*.72,by+bh*.72,cx+bw*.72,by+bh*.72-S*.34,'FА');arrow(cx-bw*.72,by+bh*.1,cx-bw*.72,by+bh*.1+S*.34,'mg');
  label(ratio<1?'ТЕЛО ПЛАВАЕТ':'ТЕЛО ТОНЕТ',cx-S*.42,ty-14,12,accent,700);label('погружено '+Math.round(submerged*100)+'%',cx-S*.35,ty+th+22,11,muted,700);break;}
 case 'pressureSolid':{
  const force=v.fp,area=v.sp,foot=S*(.22+.55*area/100),blockH=S*.46;
  line(cx-S*.9,cy+S*.42,cx+S*.9,cy+S*.42,'#8b9ba5',6);box(cx-foot/2,cy+S*.42-blockH,foot,blockH,16,'#d9b5a0','#986e5d');
  arrow(cx,cy+S*.42-blockH-S*.42,cx,cy+S*.42-blockH-S*.04,'F');for(let j=0;j<Math.min(8,Math.ceil(force/125));j++)arrow(cx-foot/2+j*foot/8,cy+S*.42+8,cx-foot/2+j*foot/8,cy+S*.42+S*.18,'','#b96b86');break;}
case 'hydrostatic':{
  const tx=cx-S*.52,ty=cy-S*.55,tw=S*1.04,th=S*1.12,depth=v.hh,rho=v.rh;
  rounded(tx,ty,tw,th,14,'rgba(125,192,216,.10)','#7da9bc');ctx.fillStyle='rgba(74,164,204,.48)';ctx.fillRect(tx+4,ty+4,tw-8,th-8);
  line(tx+4,ty+th*.08,tx+tw-4,ty+th*.08,'#dff7ff',2);
  const probeY=ty+th*(.12+.78*depth/10);line(cx,ty+th*.08,cx,probeY,'#d7dce1',3);sphere(cx,probeY,8,'#e5b77d','#8b6242');
  const bar=Math.max(.08,Math.min(1,rho*10*depth/140000));for(let j=0;j<4;j++){const yy=probeY+(j-1.5)*S*.13;arrow(cx+S*.12,yy,cx+S*(.12+.18*bar),yy,'','#e3a65d');}
  arrow(tx+tw*.76,ty+th*.1,tx+tw*.76,probeY,'h');label('датчик давления',cx-S*.35,ty+th+22,11,muted,700);break;}
case 'pascal':{
  const r1=S*(.12+.18*v.sSmall/50),r2=S*(.18+.28*v.sLarge/200),baseY=cy+S*.43;
  rounded(cx-S*.72,cy-S*.05,S*1.44,S*.62,18,'rgba(105,183,211,.12)','#7da9bc');ctx.fillStyle='rgba(70,158,197,.4)';ctx.fillRect(cx-S*.68,cy+S*.2,S*1.36,S*.34);
  cylinder(cx-S*.4,baseY-r1*2,r1,S*.32,'#9ac7d8');cylinder(cx+S*.4,baseY-r2*2,r2,S*.32,'#9ac7d8');line(cx-S*.4,baseY,cx+S*.4,baseY,'#4b91b1',8);
  const f2=v.fSmall*v.sLarge/v.sSmall,forceScale=Math.min(1,Math.max(.12,v.fSmall/500));
  arrow(cx-S*.4,baseY-r1*2-S*(.08+.32*forceScale),cx-S*.4,baseY-r1*2-S*.03,'F₁');
  arrow(cx+S*.4,baseY-r2*2-S*(.08+.32*Math.min(1,f2/500)),cx+S*.4,baseY-r2*2-S*.03,'F₂');
  label('малый поршень',cx-S*.72,cy-S*.3,10,muted,700);label('большой поршень',cx+S*.18,cy-S*.3,10,muted,700);break;}
 case 'inertia':{
  const mass=v.mIn,force=v.fIn,acc=force/mass,x=cx-S*.45,y=cy+S*.1,bw=S*(.32+.3*mass/20),travel=force===0?0:Math.min(S*.45,acc*S*.075);
  line(cx-S*.9,cy+S*.5,cx+S*.9,cy+S*.5,'#8e9ba5',5);box(x-bw/2,y-S*.3,bw,S*.38,16,'#9bb9d0','#536f8a');
  arrow(x+bw/2,y-S*.42,x+bw/2+travel,y-S*.42,'a');arrow(x,y+S*.12,x,y+S*.12+Math.min(S*.3,mass*S*.015),'mg');label('m = '+mass.toFixed(1)+' кг',x-S*.35,y+S*.25,11,ink,700);break;}
case 'gravityWeight':{
  const mass=v.mG,g=v.gG,weight=mass*g,x=cx,y=cy+S*.05;line(cx-S*.75,cy+S*.52,cx+S*.75,cy+S*.52,'#8e9ba5',6);
  box(cx-S*.2,y-S*.35,S*.4,S*.36,14,'#9bb9d0','#536f8a');arrow(cx,y+S*.02,cx,y+S*.02+Math.min(S*.72,weight/250*S*.72),'Fтяж');
  arrow(cx+S*.3,y-S*.25,cx+S*.3,y-S*.25-Math.min(S*.42,mass/100*S*.42),'N');label('m = '+mass+' кг',cx-S*.6,y-S*.45,12,ink,700);break;}
 case 'workPower':{
  // Lifting experiment with a visible load, rope, pulley and displacement.
  const floor=cy+S*.62,top=cy-S*.62,loadX=cx+S*.18,travel=Math.min(S*.55,v.sw/20*S*.55),motionRate=v.sw/Math.max(.1,v.tw),loadY=cy+S*.12-travel*(.72+.28*Math.sin(elapsed*Math.max(.15,motionRate)));
  line(cx-S*.78,floor,cx+S*.78,floor,'#9aa6ae',5);
  line(cx-S*.38,top,cx-S*.38,top+S*.18,'#687d8b',5);
  ctx.fillStyle='#8d9eaa';ctx.beginPath();ctx.arc(cx-S*.38,top+S*.2,S*.13,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#536b7b';ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle='#b98755';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-S*.38,top+S*.2);ctx.arc(cx-S*.38,top+S*.2,S*.13,Math.PI,0,true);ctx.lineTo(cx-S*.25,loadY);ctx.lineTo(loadX,loadY);ctx.stroke();
  box(loadX-S*.19,loadY,S*.38,S*.35,10,'#d8b49a','#8c6856');
  label('ГРУЗ',loadX-S*.12,loadY+S*.22,11,'#fff',700);
  arrow(cx-S*.25,top+S*.38,cx-S*.25,top+S*.38-Math.min(S*.52,v.fw/500*S*.52),'F');
  arrow(loadX+S*.28,loadY+S*.12,loadX+S*.58,loadY+S*.12,'s = '+v.sw+' м');

  break;}
 case 'simpleMachines':{
  const eta=Math.max(0,Math.min(1,v.aUseful/Math.max(1,v.aTotal))),left=cx-S*.72,right=cx+S*.72,beamY=cy+S*.16;
  line(left,beamY,right,beamY,'#9b7890',12);ctx.fillStyle='#9a7890';ctx.beginPath();ctx.moveTo(cx,beamY);ctx.lineTo(cx-S*.19,beamY+S*.42);ctx.lineTo(cx+S*.19,beamY+S*.42);ctx.closePath();ctx.fill();
  const loadH=S*(.18+.45*eta),effortH=S*(.18+.45*(1-eta));box(left-S*.08,beamY-loadH,S*.18,loadH,10,'#e8b1a0','#9a6657');box(right-S*.08,beamY-effortH,S*.18,effortH,10,'#9fc1d5','#5e7f97');
  arrow(right,beamY-effortH-S*.22,right,beamY-effortH,'Fус');arrow(left,beamY-loadH-S*.22,left,beamY-loadH,'Fпол');
  rounded(cx-S*.58,cy-S*.56,S*1.16,12,6,'rgba(150,130,145,.16)','rgba(150,130,145,.2)');ctx.fillStyle='#62a9a0';ctx.fillRect(cx-S*.58,cy-S*.56,S*1.16*eta,12);label('ДОЛЯ ПОЛЕЗНОЙ РАБОТЫ',cx-S*.58,cy-S*.66,10,muted,700);break;}
 case 'electrization':{
  const sep=S*(.35+.95*v.rEl/100),q1=v.qEl1,q2=v.qEl2,repel=q1*q2>0,attract=q1*q2<0,x1=cx-sep/2,x2=cx+sep/2,r1=18+Math.min(20,Math.abs(q1)),r2=18+Math.min(20,Math.abs(q2));
  sphere(x1,cy,r1,q1>=0?'#ed9c9e':'#7daed0');sphere(x2,cy,r2,q2>=0?'#ed9c9e':'#7daed0');
  label((q1>0?'+':'')+q1+' μКл',x1-24,cy+r1+24,12,ink,700);label((q2>0?'+':'')+q2+' μКл',x2-24,cy+r2+24,12,ink,700);
  if(repel){arrow(x1+r1,cy-10,x1+r1+S*.25,cy-10,'F₁');arrow(x2-r2,cy+10,x2-r2-S*.25,cy+10,'F₂');}
  else if(attract){arrow(x1+r1,cy-10,x1+r1+S*.2,cy-10,'F₁');arrow(x2-r2,cy+10,x2-r2-S*.2,cy+10,'F₂');}
  label(repel?'ОТТАЛКИВАНИЕ':attract?'ПРИТЯЖЕНИЕ':'НЕТ ВЗАИМОДЕЙСТВИЯ',cx-S*.45,cy-S*.55,12,accent,700);break;}
case 'electroscope':{
  const q=v.qScope,spread=Math.min(.82,q/20)*S*.62;
  ctx.fillStyle='#e9e3db';ctx.strokeStyle='#a28b72';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(cx-S*.24,cy-S*.15,S*.48,S*.78,12);ctx.fill();ctx.stroke();
  cylinder(cx,cy-S*.55,28,S*.25,'#d5b9a0');line(cx,cy-S*.3,cx,cy+S*.15,'#b18b65',5);
  line(cx,cy+S*.12,cx-spread,cy+S*.63,'#d5b06e',5);line(cx,cy+S*.12,cx+spread,cy+S*.63,'#d5b06e',5);label(q===0?'НЕ ЗАРЯЖЕН':'ЗАРЯЖЕН',cx-S*.3,cy-S*.68,12,accent,700);break;}
 case 'resistanceFactors':{
  const len=v.lenR,area=v.areaR,rho=v.rhoR,wireLen=S*(.45+1.05*len/100),thick=Math.max(2,Math.min(14,area*1.35)),x0=cx-wireLen/2,x1=cx+wireLen/2,y=cy,wireTone=rho>1?'#a34e31':rho>.5?'#bd7654':'#e6b58a';
  line(x0,y,x1,y,'#8e6349',thick+5);line(x0,y,x1,y,wireTone,thick);
  for(let j=0;j<8;j++){const x=x0+j*(x1-x0)/7;line(x,y-S*.08,x,y+S*.08,'#8e6349',1);}
  label('ρ = '+rho.toFixed(2)+' Ом·мм²/м',cx-S*.6,cy-S*.45,11,muted,700);label('l = '+len+' м',cx-S*.6,cy+S*.42,12,ink,700);label('S = '+area+' мм²',cx+S*.12,cy+S*.42,12,ink,700);break;}
case 'electricSafety':{
  const current=v.uSafe/v.rSafe,over=current>v.iSafe,heat=Math.min(1,current/Math.max(.1,v.iSafe));
  line(cx-S*.72,cy,cx-S*.2,cy,'#b87954',7);line(cx+S*.2,cy,cx+S*.72,cy,'#b87954',7);box(cx-S*.22,cy-S*.18,S*.44,S*.36,12,'#d2b9a0','#8a715e');
  line(cx-S*.2,cy,cx-S*.07,cy,'#d69a4e',4);line(cx-S*.07,cy,cx+S*.07,cy-S*(over?.24:.02),'#d69a4e',4);line(cx+S*.07,cy-S*(over?.24:.02),cx+S*.2,cy,'#d69a4e',4);
  if(over){ctx.strokeStyle='#c85f62';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,S*.38,0,Math.PI*2);ctx.stroke();label('ЗАЩИТА ОТКЛЮЧИЛА ЦЕПЬ',cx-S*.65,cy-S*.55,11,'#c85f62',700);}else label('ЦЕПЬ ЗАМКНУТА',cx-S*.42,cy-S*.55,12,'#4b9a85',700);
  for(let j=0;j<Math.round(heat*8);j++)sphere(cx-S*.42+j*S*.12,cy+S*.4,4,'#e7a15e','#a34e31');break;}
 case 'electricMotor':{
  const B=v.bMotor,I=v.iMotor,L=v.lMotor,force=B*I*L,omega=.25+force*2;
  box(cx-S*.82,cy-S*.42,S*.28,S*.84,15,'#d97785','#8b4055');box(cx+S*.54,cy-S*.42,S*.28,S*.84,15,'#6e9fc0','#365e7c');label('N',cx-S*.68,cy,18,'#fff',700);label('S',cx+S*.66,cy,18,'#fff',700);
  for(let j=-2;j<=2;j++)arrow(cx-S*.43,cy+j*S*.15,cx+S*.43,cy+j*S*.15,'B','#8db6c9');
  cylinder(cx,cy-S*.25,34,S*.55,'#b9c2cf');ctx.save();ctx.translate(cx,cy);ctx.rotate(elapsed*omega);ctx.strokeStyle='#d69a4e';ctx.lineWidth=8;ctx.strokeRect(-S*.24,-S*.3,S*.48,S*.6);ctx.restore();
  arrow(cx-S*.24,cy-S*.42,cx+S*.24,cy-S*.42,'I');arrow(cx,cy-S*.72,cx+Math.max(S*.06,Math.min(S*.55,force/5*S*.55)),cy-S*.72,'FА');break;}
 case 'heatTransfer':case 'humidity':{
  if(active==='heatTransfer'){
   const top=cy-S*.5,base=cy+S*.42;
   const intensity=Math.max(.08,Math.min(1,(v.dtH/100)*(v.areaH/5)*(v.timeH/60)));
   for(let k=0;k<3;k++){
    const x=cx-S*.88+k*S*.66,hot='#e6a05c';
    box(x,top+S*.12,S*.48,S*.62,10,k===0?'#b7c8d0':k===1?'#9ec9d1':'#d7b18d',k===0?'#667f8d':k===1?'#5d9aa6':'#9a6947');
    if(k===0){for(let j=0;j<Math.round(1+intensity*7);j++){const xx=x+S*.08+(j%4)*S*.08;line(xx,top+S*.48,xx,top+S*.18,'#e3a45e',2+intensity*2);}label('ТЕПЛОПРОВОДНОСТЬ',x-5,base+22,9,ink,700);}
    if(k===1){for(let j=0;j<Math.round(1+intensity*5);j++){const q=elapsed*1.2+j*2.1;ctx.beginPath();ctx.strokeStyle='#d99a43';ctx.lineWidth=2+intensity*2;ctx.arc(x+S*.24,top+S*.43,S*(.08+intensity*.08),-1.1+q,1.1+q);ctx.stroke();}label('КОНВЕКЦИЯ',x+S*.02,base+22,9,ink,700);}
    if(k===2){sphere(x+S*.24,top+S*.38,S*(.08+intensity*.09),hot,'#b65b36');for(let j=-2;j<=2;j++)line(x+S*.24,top+S*.16,x+S*.24+j*9*intensity,top-S*.05,'#e6a45d',1.5+intensity*2);label('ИЗЛУЧЕНИЕ',x+S*.03,base+22,9,ink,700);}
   }
   label('Интенсивность теплообмена',cx-S*.5,base+42,10,muted,700);
   label('Сравни три способа передачи энергии',cx-S*.75,cy-S*.68,12,accent,700);
  }else{
   const bx=cx-S*.65,by=cy-S*.38;
   rounded(bx,by,S*1.3,S*.82,16,'rgba(157,202,218,.16)','#7da9bc');
   const humidRatio=Math.max(0,Math.min(1,v.rhoV/v.rhoMax)),particleCount=Math.round(6+humidRatio*38);
   for(let i=0;i<particleCount;i++){const x=bx+18+((i*47)%(Math.max(1,Math.round(S*1.18)))),y=by+18+((i*29)%(Math.max(1,Math.round(S*.68))));sphere(x,y,2.5+humidRatio*2,'#9ed9e8','#4c92a8');}
   // Hygrometer dial and dew-point indicator.
   ctx.beginPath();ctx.fillStyle='#f7f1ed';ctx.strokeStyle='#718b99';ctx.lineWidth=3;ctx.arc(cx,by-S*.05,S*.18,0,Math.PI*2);ctx.fill();ctx.stroke();
   for(let i=0;i<=10;i++){const a=Math.PI*.75+i*Math.PI*1.5/10;line(cx+Math.cos(a)*S*.13,by-S*.05+Math.sin(a)*S*.13,cx+Math.cos(a)*S*.16,by-S*.05+Math.sin(a)*S*.16,'#718b99',1.5);}
   const humidity=Math.min(100,v.rhoV/v.rhoMax*100),ang=Math.PI*.75+humidity/100*Math.PI*1.5;
   line(cx,by-S*.05,cx+Math.cos(ang)*S*.12,by-S*.05+Math.sin(ang)*S*.12,accent,3);
   label('ГИГРОМЕТР',cx-S*.23,by+S*.22,10,ink,700);
   label('водяной пар в воздухе',bx+S*.15,by+S*.65,11,muted,700);
  }
  break;}
 case 'soundMedium':{
  const x0=w*.14,x1=w*.86,mid=cy,medium=values.mediumSound||'air';
  const speed=Number(v.vSound)||({air:343,water:1480,steel:5960}[medium]||343),freq=Math.max(20,Number(v.fSound)||440),lambda=speed/freq;
  const count=Math.max(7,Math.min(22,Math.round((x1-x0)/Math.max(18,lambda*30))));
  const phase=elapsed*freq*.018;
  // A visible source diaphragm drives compressions through the chosen material.
  const sourceX=x0+22;
  ctx.save();
  const body=ctx.createLinearGradient(sourceX-18,mid-58,sourceX+18,mid+58);body.addColorStop(0,'#f5e8ee');body.addColorStop(.5,accent);body.addColorStop(1,'#70445f');
  ctx.fillStyle=body;ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(sourceX-18,mid-58,36,116,8);ctx.fill();ctx.stroke();
  ctx.fillStyle=themeColor('--scene-panel','#fff');ctx.beginPath();ctx.ellipse(sourceX+8,mid,9,36,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  const mediumColor=medium==='water'?'rgba(90,166,202,.17)':medium==='steel'?'rgba(143,151,165,.2)':'rgba(220,190,160,.18)';
  ctx.fillStyle=mediumColor;ctx.strokeStyle=grid;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(sourceX+34,mid-82,x1-sourceX-34,164,14);ctx.fill();ctx.stroke();
  // Longitudinal particles: spacing visibly changes with the wave displacement.
  for(let i=0;i<70;i++){
   const base=(i/69)*(x1-sourceX-52),x=sourceX+48+base;
   const displacement=Math.sin((base/Math.max(12,lambda*18))*Math.PI*2-phase)*Math.min(9,lambda*2.2);
   const px=x+displacement;
   ctx.fillStyle=i%3===0?accent:themeColor('--scene-muted','#8b8290');
   ctx.beginPath();ctx.arc(px,mid+((i%5)-2)*8,2.4,0,Math.PI*2);ctx.fill();
  }
  // Pressure/density envelope above the particle row.
  ctx.strokeStyle=accent;ctx.lineWidth=2.2;ctx.beginPath();
  for(let x=sourceX+45;x<=x1-12;x+=2){const q=x-(sourceX+45),y=mid-112+Math.sin(q/Math.max(12,lambda*18)*Math.PI*2-phase)*20;if(x===sourceX+45)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
  arrow(sourceX+55,mid+112,x1-15,mid+112,'направление распространения');
  label('источник колебаний',x0-10,mid+83,11,muted,700);
  label('частицы среды',cx-45,mid-92,11,muted,700);
  label('λ = '+lambda.toFixed(2)+' м',cx-35,mid+145,12,ink,700);
  ctx.restore();break;}

 case 'eye':case 'opticalDevices':case 'interference':case 'diffraction':{
  if(active==='eye'){
   // Clear anatomical cross-section: cornea, iris, crystalline lens, vitreous body,
   // retina and optic nerve. Rays visibly converge on the retina.
   const ex=cx-S*.05,ey=cy,rx=S*.78,ry=S*.48;
   ctx.save();
   ctx.fillStyle='rgba(154,205,220,.18)';ctx.strokeStyle='#648fa3';ctx.lineWidth=3.5;
   ctx.beginPath();ctx.ellipse(ex,ey,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   // Cornea and iris at the front of the eye.
   ctx.fillStyle='rgba(117,190,211,.34)';ctx.strokeStyle='#4f91aa';ctx.lineWidth=3;
   ctx.beginPath();ctx.ellipse(ex-rx*.88,ey,rx*.18,ry*.54,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   line(ex-rx*.72,ey-ry*.34,ex-rx*.72,ey+ry*.34,'#8a6a82',4);
   // Crystalline lens.
   ctx.fillStyle='rgba(190,226,235,.72)';ctx.strokeStyle='#54899e';ctx.lineWidth=2.5;
   ctx.beginPath();ctx.ellipse(ex-rx*.48,ey,rx*.15,ry*.43,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   // Retina and optic nerve.
   ctx.strokeStyle='#c97891';ctx.lineWidth=7;ctx.beginPath();ctx.arc(ex+rx*.72,ey,ry*.78,-1.12,1.12);ctx.stroke();
   line(ex+rx*.92,ey,ex+rx*1.18,ey,'#d6a16c',12);
   // Three incoming rays refract through the lens and meet on the retina.
   const lensX=ex-rx*.48,retinaX=ex+rx*.72;
   const imageDistance=1/(1/Math.max(.1,v.fEye)-1/Math.max(v.fEye+.1,v.doEye));
   const retinalDistance=retinaX-lensX;
   const focusX=lensX+Math.max(.08,Math.min(1.9,imageDistance/2.4))*retinalDistance,focusY=ey;
   [-.23,0,.23].forEach((q)=>{
    const objectX=ex-rx*1.45,objectY=ey+q*S*.58,atLensY=ey+q*S*.19;
    line(objectX,objectY,lensX,atLensY,'#d99a43',2.5);
    line(lensX,atLensY,focusX,focusY,'#d99a43',2.5);
   });
   ctx.fillStyle='#d99a43';ctx.beginPath();ctx.arc(focusX,focusY,5,0,Math.PI*2);ctx.fill();
   label('изображение',Math.min(focusX,retinaX)-24,ey+ry*.55,10,ink,700);
   if(Math.abs(focusX-retinaX)>S*.12){ctx.strokeStyle='#c65c69';ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(focusX,ey-ry*.45);ctx.lineTo(focusX,ey+ry*.45);ctx.stroke();ctx.setLineDash([]);}
   // Anatomical labels with restrained leader lines.
   label('РОГОВИЦА',ex-rx*1.2,ey-ry*.83,10,muted,700);
   label('ХРУСТАЛИК',ex-rx*.66,ey+ry*.9,10,ink,700);
   label('СТЕКЛОВИДНОЕ ТЕЛО',ex-rx*.1,ey-ry*.9,10,muted,700);
   label('СЕТЧАТКА',ex+rx*.52,ey+ry*.92,10,ink,700);
   label('ЗРИТЕЛЬНЫЙ НЕРВ',ex+rx*.92,ey-ry*.5,9,muted,700);
   ctx.restore();
  }else if(active==='opticalDevices'){
   const device=v.opticalDevice||'magnifier',y=cy,f=Math.max(.5,v.fLens),d=Math.max(.6,v.dObj),di=1/(1/f-1/d),lensX=cx+S*.05;
   const lens=(x,r,labelText)=>{ctx.fillStyle='rgba(134,198,220,.22)';ctx.strokeStyle='#6b9bad';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,y,r,r*1.5,0,0,Math.PI*2);ctx.fill();ctx.stroke();label(labelText,x-r,y+r*1.85,11,ink,700);};
   const focalOffset=Math.max(S*.08,Math.min(S*.48,f/20*S));
   line(lensX-focalOffset,y-S*.58,lensX-focalOffset,y+S*.58,'rgba(195,150,90,.55)',1.5);line(lensX+focalOffset,y-S*.58,lensX+focalOffset,y+S*.58,'rgba(195,150,90,.55)',1.5);
   label('F',lensX-focalOffset-4,y-S*.62,10,muted,700);label('F′',lensX+focalOffset-5,y-S*.62,10,muted,700);
   if(device==='magnifier'){const objX=cx-S*(.2+.5*Math.min(1,d/40));lens(lensX,S*.22,'лупа');for(let k=-2;k<=2;k++){const yy=y+k*13;line(objX,yy,lensX,yy*.55+y*.45,'#d69b50',2);line(lensX,yy*.55+y*.45,lensX+S*.72,y+k*23,'#d69b50',2);ctx.save();ctx.setLineDash([5,4]);line(lensX,yy*.55+y*.45,lensX-S*.45,y+k*23,'rgba(214,155,80,.65)',1.5);ctx.restore();}label('предмет',objX-28,y+S*.55,11,muted,700);label(d<f?'предмет внутри фокуса':'предмет за фокусом',cx-S*.55,y-S*.65,11,ink,700);}
   if(device==='microscope'){const stageX=cx-S*(.42+.18*d/40);box(cx-S*.72,y-S*.58,S*.16,S*.94,12,'#9eacb8','#586b7d');line(cx-S*.64,y-S*.5,cx-S*.18,y-S*.74,themeColor('--scene-muted','#885d70'),13);lens(cx-S*.1,S*.13,'объектив');lens(cx+S*.57,S*.1,'окуляр');line(cx-S*.5,y+S*.35,cx+S*.45,y+S*.35,'#9b8794',8);box(stageX,y+S*.18,S*.3,S*.08,5,'#9b8794','#65515e');for(let k=-1;k<=1;k++){line(stageX,y+S*.25+k*8,cx-S*.1,y-S*.1+k*5,'#d69b50',2);line(cx-S*.1,y-S*.1+k*5,cx+S*.23,y-S*.2-k*10,'#d69b50',2);line(cx+S*.23,y-S*.2-k*10,cx+S*.55,y-S*.32-k*7,'#d69b50',2);}label('микроскоп',cx-S*.35,y+S*.68,12,ink,700);}
   if(device==='telescope'){const spread=18*Math.min(1,40/d);line(cx-S*.78,y,cx+S*.7,y,'#9baab5',22);lens(cx-S*.62,S*.16,'объектив');lens(cx+S*.62,S*.1,'окуляр');for(let k=-2;k<=2;k++){line(cx-S*.96,y+k*spread,cx-S*.62,y+k*spread,'#d6a45f',2);line(cx-S*.62,y+k*spread,cx+S*.62,y+k*spread*.22,'#d6a45f',2);}label('телескоп',cx-S*.22,y+S*.52,12,ink,700);}
   if(device==='camera'){const sensorX=cx+S*(.34+.12*Math.max(-1,Math.min(1,di/30)));box(cx-S*.55,y-S*.32,S*1.1,S*.62,16,'#8796a4','#485b6d');lens(lensX,S*.22,'объектив');ctx.fillStyle='#f3d18b';ctx.beginPath();ctx.roundRect(sensorX,y-S*.43,S*.08,S*.08,4);ctx.fill();label('матрица',sensorX-S*.08,y+S*.42,11,ink,700);arrow(cx-S*.82,y,cx-S*.6,y,'свет');for(let k=-2;k<=2;k++){line(cx-S*.86,y+k*12,lensX,y+k*6,'#d69b50',1.8);line(lensX,y+k*6,sensorX,y-k*5,'#d69b50',1.8);}}
   label(device==='camera'?'изображение на матрице':device==='telescope'?'параллельные лучи от далёкого объекта':device==='microscope'?'увеличенное промежуточное изображение':'виртуальное увеличенное изображение',cx-S*.72,y+S*.83,10,muted,700);
  }
  if(active==='interference'){const phase=2*Math.PI*v.pathI/Math.max(1,v.lambdaI),visibility=(1+Math.cos(phase))/2,spacing=S*(.09+.22*v.lambdaI/700);for(let k=-5;k<=5;k++){const yy=cy+k*spacing;ctx.strokeStyle=k%2?'rgba(110,160,205,.35)':'rgba(205,105,150,.68)';ctx.lineWidth=1.5+visibility*2;line(cx-S*.72,yy,cx+S*.72,yy,ctx.strokeStyle,ctx.lineWidth);}sphere(cx-S*.35,cy,9,'#f7e7b1','#a77c42');sphere(cx+S*.35,cy,9,'#f7e7b1','#a77c42');label('контраст полос: '+Math.round(visibility*100)+'%',cx-S*.4,cy+S*.68,11,ink,700);}
  if(active==='diffraction'){box(cx-S*.65,cy-S*.4,14,S*.8,8,'#b4a0a9','#705c69');box(cx+S*.65,cy-S*.4,14,S*.8,8,'#b4a0a9','#705c69');const slit=Math.max(4,Math.min(48,v.slitD*1000)),ratio=Math.max(.08,Math.min(1,v.lambdaD/(v.slitD*1000)));rounded(cx-5,cy-slit/2,10,slit,3,'#fff','#fff');const spread=S*(.12+.7*ratio);for(let k=-4;k<=4;k++){const yy=cy+k*spread*.24;line(cx+8,cy,cx+S*.68,yy,'rgba(115,166,205,.72)',2);}ctx.fillStyle='rgba(105,164,205,.18)';ctx.beginPath();ctx.moveTo(cx+S*.68,cy-spread);ctx.lineTo(cx+S*.88,cy-spread*.75);ctx.lineTo(cx+S*.88,cy+spread*.75);ctx.lineTo(cx+S*.68,cy+spread);ctx.closePath();ctx.fill();label('щель a',cx-25,cy+S*.52,12,ink,700);}
  card(active==='eye'?'Ход лучей в глазу':active==='opticalDevices'?'Оптическая система':'Волновая оптика',22,h-60,230);break;}
 default:{
  // fallback: dimensional apparatus rather than flat line-art.
  cylinder(cx,cy-S*.25,Math.max(24,S*.16),S*.7,'#b8cad7');sphere(cx,cy-S*.38,Math.max(18,S*.12),'#e6b1c3','#8c4a67');arrow(cx+S*.35,cy-S*.2,cx+S*.7,cy-S*.45,'F');
 }
 }
 ctx.restore();
};
const drawBeforeAddedModels=draw;
draw=function(){if(S3.cv&&!(active&&NEW_SCENE_IDS.has(active))&&S3.cv.style.display!=='none'){S3.cv.style.display='none';S3.ov.style.display='none';}if(active==='circuitBuilder'){drawCircuitBuilder(canvas.clientWidth,canvas.clientHeight);drawParameterReadout(canvas.clientWidth,canvas.clientHeight);drawComputedReadout(canvas.clientWidth,canvas.clientHeight);$('#clock').textContent=elapsed.toFixed(2)+' с';$('#timeScrub').value=(elapsed%30).toFixed(2);$('#timeScrubValue').textContent=(elapsed%30).toFixed(2)+' с';return;}if(active&&addedModelIds.has(active)){(NEW_SCENE_IDS.has(active)?drawNuclearAuto:drawAddedModel)(canvas.clientWidth,canvas.clientHeight);drawParameterReadout(canvas.clientWidth,canvas.clientHeight);drawComputedReadout(canvas.clientWidth,canvas.clientHeight);$('#clock').textContent=elapsed.toFixed(2)+' с';$('#timeScrub').value=(elapsed%30).toFixed(2);$('#timeScrubValue').textContent=(elapsed%30).toFixed(2)+' с';return;}drawBeforeAddedModels();};
const updateBeforeAddedModels=updateResults;
updateResults=function(){updateBeforeAddedModels();if(!active)return;if(active==='circuitBuilder'){const c=circuitEquivalent(),voltage=values.Uc;$('#result').textContent=c.open?'В цепи нет нагрузок · I = 0 А':('Rэкв = '+c.R.toFixed(2)+' Ом · I = '+c.I.toFixed(3)+' А · P = '+(voltage*c.I).toFixed(2)+' Вт · '+(circuitBuilderState.topology==='parallel'?'U на ветвях одинаково':'I в ветви одинаков'));return;}if(!addedModelIds.has(active))return;const v=values;let r='';
 switch(active){
 case 'inertia':r='a = '+(v.fIn/v.mIn).toFixed(2)+' м/с²';break;
 case 'gravityWeight':r='Fтяж = mg = '+(v.mG*v.gG).toFixed(2)+' Н';break;
 case 'floating':r='ρт/ρж = '+(v.rhoBody/v.rhoLiquid).toFixed(2)+' · '+(v.rhoBody<v.rhoLiquid?'тело плавает':'тело тонет');break;
 case 'simpleMachines':r='η = '+Math.min(100,v.aUseful/v.aTotal*100).toFixed(1)+'%';break;
 case 'electrization':{const F=9e9*Math.abs(v.qEl1*v.qEl2)*1e-12/(v.rEl/100)**2;r='F = '+F.toFixed(3)+' Н · '+(v.qEl1*v.qEl2>0?'отталкивание':v.qEl1*v.qEl2<0?'притяжение':'взаимодействия нет');break;}
 case 'electroscope':r='Заряд = '+v.qScope+' нКл · листочки '+(v.qScope===0?'не расходятся':'расходятся');break;
 case 'resistanceFactors':r='R = '+(v.rhoR*v.lenR/v.areaR).toFixed(3)+' Ом';break;
 case 'electricSafety':{const I=v.uSafe/v.rSafe;r='I = '+I.toFixed(2)+' А · '+(I>v.iSafe+1e-9?'выше номинала — защита срабатывает':(Math.abs(I-v.iSafe)<1e-9?'равен номиналу — на пределе':'ниже номинала'));break;}
 case 'electricMotor':r='F = '+(v.bMotor*v.iMotor*v.lMotor).toFixed(3)+' Н';break;
 case 'density':r='ρ = '+(v.md/(v.vd/1000)).toFixed(1)+' кг/м³';break;
 case 'pressureSolid':r='p = '+(v.fp/(v.sp/10000)).toFixed(0)+' Па';break;
 case 'hydrostatic':r='p = '+(v.rh*10*v.hh).toFixed(0)+' Па';break;
 case 'pascal':r='F₂ = '+(v.fSmall*v.sLarge/v.sSmall).toFixed(1)+' Н';break;
 case 'workPower':r='A = '+(v.fw*v.sw).toFixed(1)+' Дж · P = '+(v.fw*v.sw/v.tw).toFixed(1)+' Вт';break;
 case 'heatTransfer':r='ΔT = '+v.dtH+' °C · S = '+v.areaH.toFixed(1)+' м² · t = '+v.timeH+' с';break;
 case 'humidity':r='φ = '+Math.min(100,v.rhoV/v.rhoMax*100).toFixed(1)+'%';break;
 case 'soundMedium':r='λ = '+(v.vSound/v.fSound).toFixed(3)+' м';break;
 case 'eye':{const f=v.fEye,d=v.doEye,F=1/(1/f-1/d);r='Изображение: '+F.toFixed(2)+' см от линзы · '+(F>0?'действительное':'мнимое');break;}
 case 'opticalDevices':{const d=v.opticalDevice||'magnifier';r=d==='magnifier'?'Лупа · Γ ≈ '+(25/v.fLens).toFixed(2)+' · '+(v.dObj>v.fLens?'предмет за фокусом':'предмет внутри фокуса'):d==='microscope'?'Микроскоп · объектив формирует увеличенное промежуточное изображение':d==='telescope'?'Телескоп · параллельные лучи от далёкого объекта собираются объективом':'Фотоаппарат · объектив формирует действительное изображение на матрице';break;}
 case 'interference':{const q=v.pathI/v.lambdaI,k=Math.round(q);r='Δ/λ = '+q.toFixed(2)+' · '+(Math.abs(q-k)<.08?'близко к максимуму':'между максимумами');break;}
 case 'diffraction':r='λ/a = '+(v.lambdaD/(v.slitD*1000)).toFixed(3)+' · '+(v.slitD*1000<=v.lambdaD*3?'дифракция заметна':'дифракция слабее');break;
 case 'atomStructure':r='A = Z + N = '+(v.protons+v.neutrons)+' · заряд ядра = +'+v.protons+'e · заряд атома = '+(v.protons-v.electrons);break;
 case 'isotopes':r='A = '+(v.zIso+v.nIso)+' · Z = '+v.zIso+' · N = '+v.nIso;break;
 case 'radioactivity':r='N(t) = '+(v.n0*Math.pow(2,-v.timeR/v.half)).toFixed(1)+' ядер · прошло '+(v.timeR/v.half).toFixed(2)+' периода';break;
 case 'nuclearEnergy':r='Eсв ≈ '+(v.dm*931.5).toFixed(2)+' МэВ · Eсв/A ≈ '+(v.dm*931.5/v.aN).toFixed(3)+' МэВ/нуклон';break;
 case 'nuclearReactions':r='Баланс A: '+(v.aLeft===v.aRight?'соблюдён':'не соблюдён')+' · баланс Z: '+(v.zLeft===v.zRight?'соблюдён':'не соблюдён');break;
 case 'chainReaction':r='Число нейтронов по модели: '+Math.pow(v.multiplication,v.generations).toFixed(2)+' · k '+(v.multiplication<1?'< 1 — затухание':v.multiplication===1?'= 1 — критическое состояние':'> 1 — рост');break;
 case 'nuclearPower':r='Электрическая мощность ≈ '+(v.thermalN*v.effN/100).toFixed(1)+' МВт · потери '+(v.thermalN*(1-v.effN/100)).toFixed(1)+' МВт';break;
 }
 $('#result').textContent=r;
};
const showAreaBeforeNuclear=showArea;
showArea=function(id){if(id!=='nuclear')return showAreaBeforeNuclear(id);currentArea='nuclear';$('#models').classList.remove('hidden');$('#areaKicker').textContent='АТОМНАЯ И ЯДЕРНАЯ ФИЗИКА';$('#areaTitle').textContent='Выбери подраздел';$('#mechanicsSubsections').classList.remove('hidden');$('#subsectionContent').classList.add('hidden');$('#modelGrid').classList.add('hidden');const g=$('#mechanicsSubsections').querySelector('.subsection-grid');g.innerHTML=Object.entries(nuclearGroups).map(([id,x])=>'<button class="subsection-card" data-subsection="'+id+'"><span class="subsection-icon dynamics">⚛</span><h3>'+x.title+'</h3><p>'+x.description+'</p><span>'+x.models.length+' модели →</span></button>').join('');g.classList.remove('hidden');$('#models').scrollIntoView({behavior:'smooth'});};
const showSubsectionBeforeNuclear=showSubsection;
showSubsection=function(id){if(nuclearGroups[id]){const g=$('#mechanicsSubsections').querySelector('.subsection-grid');g.classList.add('hidden');$('#subsectionContent').classList.remove('hidden');$('#subsectionBack').textContent='← Атомная и ядерная физика';$('#subsectionBack').onclick=()=>{g.classList.remove('hidden');$('#subsectionContent').classList.add('hidden');$('#modelGrid').classList.add('hidden');};$('#subsectionBack').classList.remove('hidden');renderModels(nuclearGroups[id].models);$('#modelGrid').classList.remove('hidden');return;}showSubsectionBeforeNuclear(id);};


// Attach every newly added model to its existing curriculum subsection.
const showSubsectionExpanded=showSubsection;
showSubsection=function(id){
 if(id==='dynamics'||id==='oscillations'||id==='conservation'||id==='simpleMechanisms'){
  const groups={dynamics:['spring','friction','buoyancy','newton','pressureSolid','pascal','inertia','gravityWeight','floating'],simpleMechanisms:['simpleMachines'],oscillations:['oscPend','oscSpring','oscHarm','oscDamped','oscRes','oscWave','oscStanding','oscSound','soundMedium'],conservation:['energy','energyPend','energyFall','collision','impulse']};
  const grid=$('#mechanicsSubsections').querySelector('.subsection-grid');grid.classList.add('hidden');$('#subsectionContent').classList.remove('hidden');$('#subsectionBack').textContent='← Механика';$('#subsectionBack').onclick=()=>{grid.classList.remove('hidden');$('#subsectionContent').classList.add('hidden');$('#modelGrid').classList.add('hidden');};$('#subsectionBack').classList.remove('hidden');renderModels(groups[id]);$('#modelGrid').classList.remove('hidden');return;
 }
 showSubsectionExpanded(id);
};

$('#params').addEventListener('click',function(e){const hm=e.target.closest('[data-heat-mode]');if(hm&&active==='heatTransfer'){heatMode=hm.dataset.heatMode;$('#params').querySelectorAll('[data-heat-mode]').forEach(b=>b.classList.toggle('active',b===hm));const labels={conductivity:'Теплопроводность: энергия передаётся внутри твёрдого тела от горячего конца к холодному.',convection:'Конвекция: нагретые слои жидкости поднимаются, а более холодные опускаются.',radiation:'Излучение: энергия переносится электромагнитными волнами и не требует контакта или среды.'};$('#labDesc').textContent=labels[heatMode];$('#formula').textContent=heatMode==='conductivity'?'Q = λSΔTt / l':heatMode==='convection'?'Q = αSΔTt':'Q = εσST⁴t';drawAndUpdate();}const p=e.target.closest('[data-pressure-mode]');if(p&&active==='pressureSolid'){pressureMode=p.dataset.pressureMode;$('#params').querySelectorAll('[data-pressure-mode]').forEach(b=>b.classList.toggle('active',b===p));$('#params').querySelectorAll('.param').forEach(el=>{const k=el.querySelector('[data-key]')?.dataset.key;el.hidden=k?(pressureMode==='solid'?!['fp','sp'].includes(k):!['rh','hh'].includes(k)):false;});$('#formula').textContent=pressureMode==='solid'?'p = F/S':'p = ρgh';$('#labDesc').textContent=pressureMode==='solid'?'Твёрдое тело давит на опору: меняй силу и площадь контакта.':'Жидкость в прозрачном сосуде: меняй плотность и глубину точки наблюдения.';drawAndUpdate();}const m=e.target.closest('[data-machine-mode]');if(m&&active==='simpleMachines'){machineMode=m.dataset.machineMode;$('#params').querySelectorAll('[data-machine-mode]').forEach(b=>b.classList.toggle('active',b===m));$('#params').querySelectorAll('.param').forEach(el=>{const k=el.querySelector('[data-key]')?.dataset.key;el.hidden=k?(machineMode==='lever'?!['mSM','lSM','fSM'].includes(k):machineMode==='pulley'?!['mSM','fSM'].includes(k):!['mSM','angleSM'].includes(k)):false;});const names={lever:['Рычаг: равновесие моментов сил','F₁l₁ = F₂l₂'],pulley:['Блоки: изменение направления силы и выигрыш в силе','F = mg / n'],incline:['Наклонная плоскость: выигрыш в силе','F = mg sin α']};$('#labDesc').textContent=names[machineMode][0];$('#formula').textContent=names[machineMode][1];if(machineMode==='pulley')$('#params').insertAdjacentHTML('beforeend','<div class="param mode-switch"><label><span>Тип блока</span></label><div class="mode-switch-row"><button type="button" data-pulley-type="fixed" class="active">Неподвижный</button><button type="button" data-pulley-type="movable">Подвижный</button></div></div>');drawAndUpdate();}});
const mechanics3DIds=['pressureSolid','pascal','floating','inertia','gravityWeight','simpleMachines','heatTransfer','humidity','soundMedium','eye','opticalDevices','interference','diffraction','atomStructure','isotopes','radioactivity','nuclearEnergy','nuclearReactions','chainReaction','nuclearPower','electrization','electroscope','resistanceFactors','electricSafety','electricMotor'];let mechanics3D={renderer:null,scene:null,camera:null,model:null,refs:{},mode:''};mechanics3DIds.splice(0,mechanics3DIds.length,...mechanics3DIds.filter(x=>!['atomStructure','isotopes','radioactivity','nuclearEnergy','nuclearReactions','chainReaction','nuclearPower','eye','opticalDevices','interference','diffraction'].includes(x)));
function m3mat(c,m,r,t,o){return new THREE.MeshStandardMaterial({color:c,metalness:m||0,roughness:r===undefined?.4:r,transparent:!!t,opacity:o===undefined?1:o,side:t?THREE.DoubleSide:THREE.FrontSide});}
function m3sphere(p,x,y,z,r,mat){const o=new THREE.Mesh(new THREE.SphereGeometry(r,32,24),mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
function m3box(p,x,y,z,w,h,d,mat){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
function m3cyl(p,x,y,z,r,h,mat,axis){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,48),mat);o.position.set(x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;o.castShadow=true;p.add(o);return o;}
function m3arrow(p,pos,dir,len,col){const o=new THREE.ArrowHelper(new THREE.Vector3(dir[0],dir[1],dir[2]).normalize(),new THREE.Vector3(pos[0],pos[1],pos[2]),len,col,.18,.1);p.add(o);return o;}
function buildMechanics3D(){const d=mechanics3D;d.scene=new THREE.Scene();const bg=themeColor('--scene-bg','#fff7fa');d.scene.background=null;d.camera=new THREE.PerspectiveCamera(36,1,.1,80);d.camera.position.set(0,5.2,10.8);d.camera.lookAt(0,1.45,0);d.scene.add(new THREE.HemisphereLight(0xeaf2ff,0x6d5961,2));const key=new THREE.DirectionalLight(0xfff1df,3);key.position.set(-4,8,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);d.scene.add(key);const fill=new THREE.DirectionalLight(0xdce7ff,1.1);fill.position.set(5,4,-5);d.scene.add(fill);const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,10),m3mat(themeColor('--scene-soft','#fbe5ee'),.05,.85));floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;d.scene.add(floor);const g=new THREE.Group();d.scene.add(g);d.model=g;d.refs={};const steel=m3mat('#aeb9c1',.82,.24),dark=m3mat('#343941',.6,.3),brass=m3mat('#c49a59',.72,.25),pink=m3mat(themeColor('--ui-accent-strong','#ad557d'),.3,.26),glass=m3mat('#c8eaf1',0,.08,true,.22),water=m3mat('#168fc8',0,.12,true,.48);m3box(g,0,.02,0,7,.18,2.6,dark);m3box(g,0,.13,0,6.8,.06,2.4,steel);
if(active==='pressureSolid'){const solid=new THREE.Group();g.add(solid);d.refs.solid=solid;m3box(solid,0,.3,0,4.8,.18,1.8,steel);d.refs.block=m3box(solid,0,.82,0,1.5,.82,1.15,brass);d.refs.pressureForce=m3arrow(solid,[-1.2,1.7,.5],[0,-1,0],.8,0xd16c83);m3box(solid,0,.4,0,1.3,.025,1,pink);const liquid=new THREE.Group();g.add(liquid);d.refs.liquid=liquid;const tank=new THREE.Mesh(new THREE.BoxGeometry(3,2.8,1.65),glass);tank.position.set(0,1.55,0);liquid.add(tank);const fill=new THREE.Mesh(new THREE.BoxGeometry(2.76,1.8,1.4),water);fill.position.set(0,1.05,0);liquid.add(fill);d.refs.fill=fill;d.refs.probe=m3cyl(liquid,.8,1,.35,.075,.45,brass);d.refs.liquidArrows=[m3arrow(liquid,[.8,1,.8],[1,0,0],.55,0xd99a43),m3arrow(liquid,[.8,1,.8],[-1,0,0],.55,0xd99a43)];}
else if(active==='pascal'){
 const smallX=-1.45,bigX=1.45,bottom=.48,top=2.62,level=2.12;
 const smallAssembly=new THREE.Group(),bigAssembly=new THREE.Group();smallAssembly.position.x=smallX;bigAssembly.position.x=bigX;g.add(smallAssembly,bigAssembly);
 const makeCylinder=(parent,r,h,mat,y)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,56,1,true),mat);o.position.y=y;parent.add(o);return o;};
 const makeRim=(parent,r,y)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(r,.045,12,56),steel);o.rotation.x=Math.PI/2;o.position.set(0,y,0);parent.add(o);return o;};
 const sWall=makeCylinder(smallAssembly,.43,top-bottom,glass,(top+bottom)/2),bWall=makeCylinder(bigAssembly,.69,top-bottom,glass,(top+bottom)/2);
 makeRim(smallAssembly,.43,top);makeRim(bigAssembly,.69,top);
 d.refs.smallAssembly=smallAssembly;d.refs.bigAssembly=bigAssembly;
 d.refs.waterSmall=m3cyl(smallAssembly,0,(bottom+level)/2,0,.39,level-bottom,water);
 d.refs.waterLarge=m3cyl(bigAssembly,0,(bottom+level)/2,0,.63,level-bottom,water);
 d.refs.pipeGlass=m3cyl(g,0,.72,0,.24,2.9,glass,'x');d.refs.pipeWater=m3cyl(g,0,.72,0,.17,2.9,water,'x');
 d.refs.p1=m3cyl(smallAssembly,0,level+.07,0,.37,.16,brass);d.refs.p2=m3cyl(bigAssembly,0,level+.07,0,.61,.16,brass);
 d.refs.rod1=m3cyl(smallAssembly,0,level+.39,0,.095,.52,dark);d.refs.rod2=m3cyl(bigAssembly,0,level+.39,0,.095,.52,dark);
 d.refs.a1=m3arrow(g,[smallX,2.98,.25],[0,-1,0],.62,0xd16c83);d.refs.a2=m3arrow(g,[bigX,2.98,.25],[0,1,0],.62,0x4c9d91);
 d.refs.pascalBase=m3box(g,0,.28,0,3.8,.16,1.1,steel);
}
else if(active==='floating'){const tank=new THREE.Mesh(new THREE.BoxGeometry(3.6,3.1,1.9),glass);tank.position.set(0,1.65,0);g.add(tank);const fill=new THREE.Mesh(new THREE.BoxGeometry(3.35,2.2,1.65),water);fill.position.set(0,1.2,0);g.add(fill);d.refs.body=m3box(g,0,2.25,.1,.95,.82,.82,brass);d.refs.up=m3arrow(g,[.72,1.35,.55],[0,1,0],.9,0xd16c83);d.refs.down=m3arrow(g,[-.72,2,.55],[0,-1,0],.9,0xd99a43);}
else if(active==='inertia'){for(let z=-.55;z<=.56;z+=1.1)m3box(g,0,.36,z,6.8,.13,.12,steel);const cart=new THREE.Group();g.add(cart);d.refs.cart=cart;m3box(cart,0,.82,0,1.55,.2,.95,steel);m3box(cart,0,1.08,0,1.1,.36,.76,brass);for(let x of [-.53,.53])for(let z of [-.48,.48])m3cyl(cart,x,.54,z,.2,.15,dark,'z');d.refs.force=m3arrow(g,[.8,1.25,.3],[1,0,0],1,0xd16c83);}
else if(active==='gravityWeight'){m3box(g,0,.3,0,2.8,.16,1.7,steel);m3box(g,0,.55,0,1.5,.34,1.1,dark);d.refs.body=m3box(g,0,1.5,0,.86,.86,.86,brass);d.refs.gravity=m3arrow(g,[-.55,1.5,.55],[0,-1,0],1,0xd99a43);d.refs.normal=m3arrow(g,[.55,.9,.55],[0,1,0],.9,0x4c9d91);}
else if(active==='simpleMachines'){
 const lever=new THREE.Group();g.add(lever);d.refs.lever=lever;
 m3box(lever,0,1.8,0,4.7,.18,.6,steel);const fulcrum=new THREE.Mesh(new THREE.ConeGeometry(.42,.82,4),dark);fulcrum.position.set(0,1.15,0);fulcrum.rotation.z=Math.PI;lever.add(fulcrum);
 m3box(lever,-1.65,2.2,0,.58,.58,.58,brass);m3box(lever,1.65,2.2,0,.58,.58,.58,pink);
 const pulley=new THREE.Group();g.add(pulley);d.refs.pulley=pulley;
 const ropeMat=m3mat('#76513d',.1,.55),makeRope=(pts)=>{const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const o=new THREE.Mesh(new THREE.TubeGeometry(curve,96,.045,10,false),ropeMat);pulley.add(o);return o;};
 const support=m3box(pulley,0,4.15,0,3.8,.2,.8,steel);d.refs.pulleySupport=support;
 const wheelFixed=new THREE.Group();pulley.add(wheelFixed);wheelFixed.position.set(0,3.45,0);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.58,.13,20,64),brass);wheelFixed.add(rim);
 m3cyl(wheelFixed,0,0,0,.17,.9,steel,'z');
 for(let k=0;k<8;k++){const spoke=m3box(wheelFixed,0,0,0,.055,.92,.08,steel);spoke.rotation.z=k*Math.PI/4;}
 d.refs.fixedWheel=wheelFixed;
 d.refs.fixedRope=makeRope([[-.58,3.45,0],[-.58,2.9,0],[-.58,2.2,0],[-.58,1.35,0],[-.58,.95,0],[-.58,.8,0],[0,.8,0],[.58,.8,0],[.58,.95,0],[.58,1.35,0],[.58,2.2,0],[.58,2.9,0],[.58,3.45,0]]);
 const leftLoad=m3box(pulley,-.58,.48,0,.72,.78,.72,brass),rightLoad=m3box(pulley,.58,.48,0,.72,.78,.72,pink);
 d.refs.loadFixed=leftLoad;d.refs.loadRight=rightLoad;
 const movable=new THREE.Group();pulley.add(movable);d.refs.movableAssembly=movable;
 const anchor=m3box(movable,-1.25,3.92,0,.16,.3,.16,dark);
 const wheelMove=new THREE.Group();movable.add(wheelMove);wheelMove.position.set(0,1.8,0);
 const rimMove=new THREE.Mesh(new THREE.TorusGeometry(.58,.13,20,64),brass);wheelMove.add(rimMove);m3cyl(wheelMove,0,0,0,.17,.9,steel,'z');
 for(let k=0;k<8;k++){const spoke=m3box(wheelMove,0,0,0,.055,.92,.08,steel);spoke.rotation.z=k*Math.PI/4;}
 d.refs.movingWheel=wheelMove;
 d.refs.movableRope=makeRope([[-1.25,3.75,0],[-1.25,2.8,0],[-.58,1.8,0],[0,1.22,0],[.58,1.8,0],[1.25,2.8,0],[1.25,3.75,0]]);
 const loadMovable=m3box(movable,0,.88,0,.82,.72,.76,brass),effortLoad=m3box(movable,1.25,1.1,0,.66,.72,.66,pink);
 d.refs.loadMovable=loadMovable;d.refs.effortLoad=effortLoad;d.refs.movableAnchor=anchor;
 const incline=new THREE.Group();g.add(incline);d.refs.incline=incline;m3box(incline,0,.5,0,4.6,.18,1.6,steel);d.refs.inclineBlock=m3box(incline,0,.94,0,.72,.72,.72,brass);d.refs.slopeArrow=m3arrow(incline,[1.7,1.8,.55],[0,-1,0],.8,0xd16c83);
}
else if(active==='heatTransfer'){
 const hot=m3mat('#df6048',.12,.24),warm=m3mat('#e7a35e',.08,.3),cool=m3mat('#5b9ecb',.08,.28),fluid=m3mat('#80c9df',0,.12,true,.48);
 const conduction=new THREE.Group();g.add(conduction);d.refs.heatConduct=conduction;
 m3box(conduction,-.1,1.28,0,4.6,.46,.92,steel);m3box(conduction,-2.18,1.28,0,.42,.66,1.02,hot);m3box(conduction,1.98,1.28,0,.42,.66,1.02,cool);
 d.refs.heatFlow=[];for(let i=0;i<9;i++)d.refs.heatFlow.push(m3sphere(conduction,-1.65+(i%3)*.78,1.28+Math.floor(i/3)*.12,.52,.075,warm));
 d.refs.heatArrows=[];for(let i=0;i<4;i++)d.refs.heatArrows.push(m3arrow(conduction,[-1.65+i*.82,1.75,.62],[1,0,0],.42,0xe49a4e));
 const convection=new THREE.Group();g.add(convection);d.refs.heatConvection=convection;
 const vessel=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,2.9,64,1,true),glass);vessel.position.set(0,1.62,0);convection.add(vessel);
 const bottom=new THREE.Mesh(new THREE.CircleGeometry(1.15,64),glass);bottom.rotation.x=-Math.PI/2;bottom.position.y=.17;convection.add(bottom);
 const waterColumn=new THREE.Mesh(new THREE.CylinderGeometry(1.08,1.08,2.35,64),fluid);waterColumn.position.y=1.3;convection.add(waterColumn);
 m3box(convection,0,.12,0,1.45,.16,1.35,hot);d.refs.convectionParticles=[];
 for(let i=0;i<18;i++){const a=i*Math.PI*2/18;d.refs.convectionParticles.push(m3sphere(convection,Math.cos(a)*.66,.42+(i%6)*.31,Math.sin(a)*.66,.07,i%3?warm:cool));}
 d.refs.convectionArrows=[m3arrow(convection,[-.55,.42,.75],[0,1,0],.78,0xe49a4e),m3arrow(convection,[.55,2.55,.75],[0,-1,0],.72,0x579bd0)];
 const radiation=new THREE.Group();g.add(radiation);d.refs.heatRadiation=radiation;
 const heater=m3sphere(radiation,-1.35,1.5,0,.58,hot);heater.scale.set(1.3,.8,.8);d.refs.radiantHeater=heater;
 m3box(radiation,1.55,1.18,0,.28,2.2,1.15,steel);m3box(radiation,1.36,1.18,.62,.12,1.9,.08,cool);
 d.refs.radiationRays=[];for(let i=0;i<7;i++){const y=.55+i*.31;d.refs.radiationRays.push(m3arrow(radiation,[-.72,y,.12],[1,.05*(i-3),0],1.45,0xe7a04c));}
 d.refs.heatConduct.visible=heatMode==='conductivity';d.refs.heatConvection.visible=heatMode==='convection';d.refs.heatRadiation.visible=heatMode==='radiation';
}
else if(active==='humidity'){
 // Framed glass laboratory chamber, visible water source and cooled condensation plate.
 const chamber=new THREE.Group();g.add(chamber);d.refs.humidityChamber=chamber;
 const edge=m3mat('#d5e4e9',.18,.22),cold=m3mat('#9ac8dc',.28,.2),tray=m3mat('#b8c5ce',.72,.24);
 m3box(chamber,-.72,.34,0,3.5,.16,2.55,steel);
 m3box(chamber,-2.42,1.78,0,.12,2.8,2.45,edge);m3box(chamber,.98,1.78,0,.12,2.8,2.45,edge);
 m3box(chamber,-.72,3.16,0,3.5,.12,2.55,edge);m3box(chamber,-.72,1.78,-1.22,3.5,2.8,.09,glass);
 m3box(chamber,-.72,1.78,1.22,3.5,2.8,.035,m3mat('#b9e1ec',0,.1,true,.12));
 m3box(chamber,-.72,.48,0,2.8,.12,1.9,tray);
 const waterSurface=new THREE.Mesh(new THREE.BoxGeometry(2.55,.035,1.55),water);waterSurface.position.set(-.72,.57,0);chamber.add(waterSurface);
 d.refs.coldPlate=m3box(chamber,-.72,3.0,0,2.45,.12,1.62,cold);
 d.refs.condensed=[];const dropletMat=m3mat('#63b9d8',.05,.08,true,.88);
 for(let i=0;i<30;i++){const p=m3sphere(chamber,-1.82+(i%10)*.245,2.91,((i*7)%7)*.19-.57,.045+(i%3)*.012,dropletMat);p.visible=false;d.refs.condensed.push(p);}
 d.refs.vapor=[];
 for(let i=0;i<64;i++){const x=-2.02+((i*17)%31)/10,z=((i*7)%19)/10-.88,p=m3sphere(chamber,x,.78+((i*13)%20)/10,z,.035,i%4===0?m3mat('#b8e8f2',0,.12,true,.9):m3mat('#72b8d2',0,.16,true,.82));p.userData={x,z,phase:i*1.71,drift:.35+(i%5)*.08};d.refs.vapor.push(p);}
 // Large, front-facing analogue hygrometer with a three-zone 0–100 scale.
 const dial=new THREE.Group();dial.position.set(2.05,1.78,.78);g.add(dial);d.refs.hygroDial=dial;
 m3cyl(dial,0,0,0,.91,.2,dark,'z');m3cyl(dial,0,0,.12,.82,.045,m3mat('#fbf8f5',.02,.42),'z');
 const bezel=new THREE.Mesh(new THREE.TorusGeometry(.88,.075,18,72),brass);bezel.position.z=.16;dial.add(bezel);
 const arc=(color,a0,a1)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(.69,.035,10,48,a1-a0),m3mat(color,.12,.3));o.rotation.z=a0;o.position.z=.17;dial.add(o);};
 arc('#70b9a4',-Math.PI*.78,-Math.PI*.26);arc('#e0b45f',-Math.PI*.26,Math.PI*.18);arc('#d87988',Math.PI*.18,Math.PI*.78);
 d.refs.hygroTicks=[];
 for(let i=0;i<=20;i++){const a=-Math.PI*.78+i*Math.PI*1.56/20,r1=.57,r2=i%2===0?.72:.66,tick=m3box(dial,Math.sin(a)*(r1+r2)/2,Math.cos(a)*(r1+r2)/2,.205,.022,r2-r1,.025,steel);tick.rotation.z=-a;d.refs.hygroTicks.push(tick);}
 d.refs.hygroNeedle=m3box(dial,0,.25,.25,.045,.83,.045,pink);m3sphere(dial,0,0,.29,.105,brass);m3box(dial,0,-.48,.2,.56,.1,.035,steel);
}
if(active==='soundMedium'){d.refs.speaker=m3box(g,-2,1.4,0,.65,1.2,.75,dark);d.refs.cone=m3cyl(g,-1.62,1.4,0,.38,.12,steel,'x');d.refs.soundRings=[];for(let i=0;i<6;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.5+i*.34,.025,8,64),m3mat('#9a6ac4',.05,.25,true,.65));ring.position.set(-.8,1.4,0);ring.rotation.y=Math.PI/2;g.add(ring);d.refs.soundRings.push(ring);}}
else if(active==='eye'){d.refs.eye=m3sphere(g,0,1.7,0,1.25,m3mat('#d7a9a0',.08,.28));d.refs.iris=m3sphere(g,-1.02,1.7,0,.34,m3mat('#6c9a9e',.12,.2));d.refs.lens=m3sphere(g,-.72,1.7,0,.24,m3mat('#bde8f3',0,.06,true,.7));d.refs.retina=m3sphere(g,.92,1.7,0,.13,m3mat('#cf6d79',.1,.3));d.refs.eyeRay=m3arrow(g,[-3,2.2,.2],[1,-.12,0],2,0xd99a43);}
else if(active==='opticalDevices'){d.refs.opticTube=m3cyl(g,0,1.65,0,.42,3.8,dark,'x');d.refs.opticLens1=m3cyl(g,-1.85,1.65,0,.52,.12,glass,'x');d.refs.opticLens2=m3cyl(g,1.85,1.65,0,.52,.12,glass,'x');d.refs.opticObject=m3box(g,-2.8,1.65,0,.12,.9,.12,pink);d.refs.opticRay=m3arrow(g,[-2.7,2.15,.25],[1,0,0],4.6,0xd99a43);}
else if(active==='interference'||active==='diffraction'){d.refs.laser=m3cyl(g,-2.6,1.4,0,.22,.85,pink,'x');d.refs.aperture=m3box(g,-.3,1.4,0,.12,2.2,1.2,dark);d.refs.screen=m3box(g,2.45,1.4,0,.12,2.8,1.6,steel);d.refs.beams=[];for(let i=0;i<9;i++)d.refs.beams.push(m3box(g,1.05,1.4+(i-4)*.18,.04,.04,.035,1.15,pink));}
else if(active==='atomStructure'||active==='isotopes'){d.refs.nucleus=new THREE.Group();g.add(d.refs.nucleus);d.refs.nucleons=[];for(let i=0;i<16;i++){const p=m3sphere(d.refs.nucleus,Math.sin(i*2.4)*.23,Math.cos(i*1.7)*.23,Math.sin(i*.8)*.23,.17,i%2?pink:brass);d.refs.nucleons.push(p);}d.refs.orbits=[];for(let i=0;i<3;i++){const o=new THREE.Mesh(new THREE.TorusGeometry(1.1+i*.32,.018,8,64),steel);o.rotation.set(i*.75,i*.45,0);o.position.set(0,1.7,0);g.add(o);d.refs.orbits.push(o);}d.refs.electrons=[];for(let i=0;i<6;i++)d.refs.electrons.push(m3sphere(g,0,1.7,0,.095,m3mat('#5c9ed6',.15,.2)));}
else if(active==='radioactivity'){d.refs.radioCore=m3sphere(g,0,1.5,0,.65,brass);d.refs.decay=[];for(let i=0;i<24;i++)d.refs.decay.push(m3sphere(g,Math.sin(i*2.4)*1.1,1.5+Math.cos(i*1.7)*.8,Math.sin(i*.8)*.8,.075,pink));}
else if(active==='nuclearEnergy'||active==='nuclearReactions'){d.refs.nucleusA=new THREE.Group();g.add(d.refs.nucleusA);for(let i=0;i<12;i++)m3sphere(d.refs.nucleusA,Math.sin(i*2.4)*.22,Math.cos(i*1.7)*.22,Math.sin(i*.8)*.22,.16,i%2?pink:brass);d.refs.energyArrow=m3arrow(g,[-1,1.6,.4],[1,0,0],2,0xd99a43);d.refs.nucleusB=new THREE.Group();g.add(d.refs.nucleusB);for(let i=0;i<8;i++)m3sphere(d.refs.nucleusB,Math.sin(i*2.4)*.18,Math.cos(i*1.7)*.18,Math.sin(i*.8)*.18,.14,i%2?pink:brass);}
else if(active==='chainReaction'){d.refs.chainNodes=[];for(let gen=0;gen<4;gen++){const count=Math.pow(2,gen);for(let j=0;j<Math.min(count,8);j++)d.refs.chainNodes.push(m3sphere(g,-2.3+gen*1.45,1.4+(j-(Math.min(count,8)-1)/2)*.36,Math.sin(j*2+gen)*.35,.12,gen%2?pink:brass));}}
else if(active==='nuclearPower'){const names=[[-2.25,'Тепло'],[-.75,'Турбина'],[.75,'Генератор'],[2.25,'Сеть']];d.refs.powerBlocks=[];names.forEach((p,i)=>{const b=m3box(g,p[0],1.55,0,1.05,1.35,.9,i%2?steel:brass);d.refs.powerBlocks.push(b);if(i<3)m3arrow(g,[p[0]+.55,1.55,.2],[1,0,0],.65,0x4c9d91);});}
else if(active==='electrization'){d.refs.chargeA=m3sphere(g,-1.45,1.55,0,.55,pink);d.refs.chargeB=m3sphere(g,1.45,1.55,0,.55,brass);d.refs.chargeField=[];for(let i=0;i<8;i++)d.refs.chargeField.push(m3arrow(g,[-.7,1.55+(i-3.5)*.15,.4],[1,0,0],.35,0x5c9ed6));}
else if(active==='electroscope'){d.refs.jar=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,2.1,48,1,true),glass);d.refs.jar.position.set(0,1.45,0);g.add(d.refs.jar);d.refs.electroRod=m3cyl(g,0,2.7,0,.07,1.2,brass);d.refs.leafA=m3box(g,-.12,1.05,0,.045,.95,.035,brass);d.refs.leafB=m3box(g,.12,1.05,0,.045,.95,.035,brass);}
else if(active==='resistanceFactors'){d.refs.wire=m3cyl(g,0,1.5,0,.09,4.8,brass,'x');d.refs.wireTurns=[];for(let i=0;i<24;i++){const o=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,8,32),pink);o.position.set(-2.1+i*.18,1.5,0);o.rotation.y=Math.PI/2;g.add(o);d.refs.wireTurns.push(o);}}
else if(active==='electricSafety'){d.refs.battery=m3box(g,-2,1.3,0,.65,1.25,.55,brass);d.refs.fuse=m3box(g,-.45,1.3,0,.7,.28,.28,steel);d.refs.lamp=m3sphere(g,1.4,1.5,0,.4,m3mat('#f6d77b',.05,.2,true,.85));d.refs.safetyWires=[m3cyl(g,-1.2,.75,0,.045,1.7,pink,'x'),m3cyl(g,.5,.75,0,.045,1.7,steel,'x')];}
else if(active==='electricMotor'){d.refs.motorBody=m3cyl(g,0,1.5,0,.9,2.5,steel,'x');d.refs.rotor=m3cyl(g,0,1.5,0,.34,2.1,brass,'x');d.refs.magnets=[m3box(g,-1.5,1.5,0,.45,1.3,.8,pink),m3box(g,1.5,1.5,0,.45,1.3,.8,brass)];d.refs.motorCoil=m3cyl(g,0,1.5,0,.66,.18,pink,'x');}
d.mode=active+'|'+(active==='pressureSolid'?pressureMode:active==='simpleMachines'?machineMode+'|'+pulleyType:active==='heatTransfer'?heatMode:'');}
function drawMechanics3D(){if(!window.THREE)return false;const sim=document.querySelector('.sim');if(!sim)return;let el=document.getElementById('mechanics3DCanvas');if(!el){el=document.createElement('canvas');el.id='mechanics3DCanvas';sim.appendChild(el);}el.style.cssText='position:absolute;left:0;top:'+canvas.offsetTop+'px;width:'+canvas.clientWidth+'px;height:'+canvas.clientHeight+'px;z-index:2;pointer-events:none;background:transparent;display:block';if(!mechanics3D.renderer){try{mechanics3D.renderer=new THREE.WebGLRenderer({canvas:el,antialias:true,alpha:true});mechanics3D.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));mechanics3D.renderer.shadowMap.enabled=true;mechanics3D.renderer.shadowMap.type=THREE.PCFSoftShadowMap;mechanics3D.renderer.outputEncoding=THREE.sRGBEncoding;}catch(e){return false;}}const d=mechanics3D,mode=active+'|'+(active==='pressureSolid'?pressureMode:active==='simpleMachines'?machineMode+'|'+pulleyType:active==='heatTransfer'?heatMode:'');if(d.mode!==mode)buildMechanics3D();const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;d.renderer.setSize(w,h,false);d.camera.aspect=w/h;d.camera.updateProjectionMatrix();const r=d.refs,v=values;
if(active==='pressureSolid'){r.solid.visible=pressureMode==='solid';r.liquid.visible=pressureMode==='liquid';r.block.scale.set(Math.max(.65,Math.min(1.35,Math.sqrt(20/v.sp))),Math.max(.75,Math.min(1.5,.75+v.fp/1200)),Math.max(.65,Math.min(1.35,Math.sqrt(20/v.sp))));r.pressureForce.setLength(Math.min(1.7,.25+v.fp/650),.2,.12);r.fill.scale.y=Math.max(.3,Math.min(1.5,v.hh/4));r.fill.position.y=.25+r.fill.scale.y*.55;r.probe.position.y=.5+v.hh*.14;r.liquidArrows.forEach(x=>x.setLength(Math.min(1.3,.2+v.rh*v.hh/14000),.15,.1));}
if(active==='pascal'){const ratio=Math.max(1,v.sLarge/v.sSmall),push=Math.min(.32,.045+v.fSmall/1900),rise=push/ratio,base=.48,smallH=1.64-push,bigH=1.64+rise;const rs=.43*Math.sqrt(v.sSmall/5),rb=.69*Math.sqrt(v.sLarge/50);r.smallAssembly.scale.set(rs/.43,1,rs/.43);r.bigAssembly.scale.set(rb/.69,1,rb/.69);const smallTop=base+smallH,bigTop=base+bigH;r.waterSmall.scale.y=smallH/1.64;r.waterSmall.position.y=base+smallH/2;r.waterLarge.scale.y=bigH/1.64;r.waterLarge.position.y=base+bigH/2;r.p1.position.y=smallTop+.07;r.p2.position.y=bigTop+.07;r.rod1.position.y=smallTop+.39;r.rod2.position.y=bigTop+.39;r.a1.position.set(-1.45,smallTop+.78,.25);r.a2.position.set(1.45,bigTop+.78,.25);r.a1.setLength(Math.min(1.45,.3+v.fSmall/350),.18,.1);r.a2.setLength(Math.min(1.45,.3+v.fSmall*ratio/350),.18,.1);}
if(active==='floating'){const ratio=v.rhoBody/v.rhoLiquid;r.body.position.y=ratio<1?2.3-.8*(1-ratio):1.12;r.up.setLength(Math.min(1.5,.3+v.rhoLiquid/1000*.7),.18,.1);r.down.setLength(Math.min(1.5,.3+v.rhoBody/1000*.7),.18,.1);}
if(active==='inertia'){const t=elapsed%4,acc=v.fIn/Math.max(.5,v.mIn);r.cart.position.x=-2+Math.min(3.5,.1*acc*t*t);r.cart.scale.setScalar(Math.max(.8,Math.min(1.3,Math.cbrt(v.mIn/5))));r.force.setLength(Math.min(1.6,.15+v.fIn/65),.2,.12);}
if(active==='gravityWeight'){const k=Math.max(.8,Math.min(1.5,Math.cbrt(v.mG/10))),len=Math.min(1.7,.2+v.mG*v.gG/100);r.body.scale.setScalar(k);r.body.position.y=.98+k*.5;r.gravity.position.y=.98+k*.5;r.gravity.setLength(len,.2,.12);r.normal.setLength(len,.2,.12);}
if(active==='simpleMachines'){r.lever.visible=machineMode==='lever';r.pulley.visible=machineMode==='pulley';r.incline.visible=machineMode==='incline';const m=v.mSM,F=v.fSM;if(machineMode==='lever'){r.lever.scale.x=Math.max(.7,Math.min(1.5,v.lSM/2));r.lever.rotation.z=Math.max(-.16,Math.min(.16,(F-m*10/2)*.0007));}if(machineMode==='pulley'){const moving=pulleyType==='movable',lift=Math.min(.48,Math.max(0,F/1000));r.fixedWheel.visible=!moving;r.fixedRope.visible=!moving;r.loadFixed.visible=!moving;r.loadRight.visible=!moving;r.movableAssembly.visible=moving;r.movingWheel.visible=moving;r.movableRope.visible=moving;r.loadMovable.visible=moving;r.effortLoad.visible=moving;r.movingWheel.position.y=1.8+lift;r.loadMovable.position.y=.88+lift;r.effortLoad.position.y=1.1+lift*.5;r.movingWheel.rotation.z=elapsed*(.5+F/260);r.fixedWheel.rotation.z=elapsed*(.5+F/260);}if(machineMode==='incline'){r.incline.rotation.z=-v.angleSM*Math.PI/180;r.inclineBlock.position.x=-1.2+Math.min(2.4,(elapsed%4)*.6);}}
if(active==='heatTransfer'){
 const heat=Math.min(1,values.dtH/100),speed=.25+values.timeH/20,area=Math.max(.55,Math.min(1.65,values.areaH));
 r.heatConduct.visible=heatMode==='conductivity';r.heatConvection.visible=heatMode==='convection';r.heatRadiation.visible=heatMode==='radiation';
 r.heatConduct.scale.set(1,area,area);r.heatFlow.forEach((o,i)=>{o.position.x=-1.85+((i*.54+elapsed*speed*.55)%3.45);o.material.color.setHSL(.045+heat*.07,.72,.5);});
 r.heatArrows.forEach((o,i)=>{o.position.x=-1.7+i*.86+Math.sin(elapsed*1.4+i)*.08;o.setLength(.25+heat*.5,.14,.08);});
 r.convectionParticles.forEach((o,i)=>{const a=elapsed*(.55+heat*.55)+i*Math.PI*2/18;o.position.set(Math.cos(a)*.62,.35+((i*.19+elapsed*(.28+heat*.38))%2.15),Math.sin(a)*.62);o.material.color.set(i%3?'#e6a05b':'#5b9ecb');});
 r.convectionArrows[0].setLength(.35+heat*.75,.16,.1);r.convectionArrows[1].setLength(.35+heat*.65,.16,.1);
 r.radiationRays.forEach((o,i)=>{o.setLength(1.0+heat*.85,.15,.09);o.position.x=-.72+((elapsed*.42+i*.32)%1.15);});
 r.radiantHeater.material.emissive=new THREE.Color('#ed6a35');r.radiantHeater.material.emissiveIntensity=.25+heat*.85;
}
if(active==='humidity'){
 const raw=values.rhoV/Math.max(.1,values.rhoMax),rel=Math.max(0,Math.min(1,raw)),sat=raw>=1;
 r.vapor.forEach((o,i)=>{const u=o.userData,t=elapsed*u.drift+u.phase;o.visible=i<Math.round(14+rel*50);o.scale.setScalar(.72+rel*.55);o.position.set(u.x+Math.sin(t*.73)*.12,.78+((i*.17+elapsed*(.18+rel*.22))%2.05),u.z+Math.cos(t*.61)*.12);});
 r.condensed.forEach((o,i)=>{o.visible=sat&&i<Math.min(30,Math.round(5+(raw-1)*32));o.scale.setScalar(.72+Math.min(.8,Math.max(0,raw-1)*.3));o.position.y=2.91+Math.sin(elapsed*.7+i)*.018;});
 r.hygroNeedle.rotation.z=.78*Math.PI-rel*1.56*Math.PI;
 r.coldPlate.material.emissive=new THREE.Color('#5aa6c8');r.coldPlate.material.emissiveIntensity=sat?.24:.04;
}
if(active==='soundMedium'){const speed=values.vSound||343,freq=values.fSound||440,lambda=speed/freq;r.soundRings.forEach((o,i)=>{const k=((elapsed*(.3+freq/900)+i*.16)%1);o.scale.setScalar(.35+k*Math.min(2.2,lambda/1.5));o.material.opacity=.7*(1-k);});}
if(active==='eye'){const focal=values.fEye||2,dist=values.doEye||60;r.lens.scale.setScalar(.8+Math.min(.45,2/focal*.15));r.eyeRay.setLength(Math.min(5,1.4+dist/45),.16,.08);}
if(active==='opticalDevices'){const f=values.fLens||5,dist=values.dObj||4;r.opticLens1.scale.setScalar(.8+f/25);r.opticLens2.scale.setScalar(.8+f/25);r.opticObject.position.x=-2.8+Math.min(1.2,dist/30);r.opticRay.setLength(Math.min(5,2+25/f),.16,.08);}
if(active==='interference'||active==='diffraction'){const wave=active==='interference'?values.lambdaI:values.lambdaD,width=active==='interference'?Math.max(.5,values.pathI/550):Math.max(.3,1/values.slitD);r.aperture.scale.y=active==='diffraction'?Math.max(.3,1/width):1;r.beams.forEach((o,i)=>{o.material.color.setHSL((wave-400)/150,.75,.58);o.scale.x=.6+width*.18;o.position.y=1.4+(i-4)*.18+Math.sin(elapsed*2+i)*.015;});}
if(active==='atomStructure'||active==='isotopes'){const z=active==='atomStructure'?values.protons:values.zIso,n=active==='atomStructure'?values.neutrons:values.nIso;const count=Math.max(1,Math.min(16,z+n));r.nucleons.forEach((o,i)=>{o.visible=i<count;o.position.set(Math.sin(i*2.4)*(.12+count*.012),Math.cos(i*1.7)*(.12+count*.012),Math.sin(i*.8)*(.12+count*.012));});r.electrons.forEach((o,i)=>{o.visible=i<Math.min(6,z);const t=elapsed*(.7+i*.08)+i*Math.PI/3;o.position.set(Math.cos(t)*(1.1+(i%3)*.32),1.7+Math.sin(t)*(1.1+(i%3)*.32),Math.sin(t*.7)*.55);});}
if(active==='radioactivity'){const remain=Math.pow(.5,values.timeR/Math.max(1,values.half));r.radioCore.scale.setScalar(.7+Math.min(.6,values.n0/12000));r.decay.forEach((o,i)=>{o.visible=i<Math.max(1,Math.round(24*remain));const t=elapsed*.2+i*2.4;o.position.set(Math.sin(t)*(.8+i*.018),1.5+Math.cos(t*1.1)*(.6+i*.012),Math.sin(t*.8)*(.5+i*.01));});}
if(active==='nuclearEnergy'||active==='nuclearReactions'){const m=active==='nuclearEnergy'?values.dm:Math.abs(values.aLeft-values.aRight)+Math.abs(values.zLeft-values.zRight);if(active==='nuclearEnergy'){r.nucleusA.scale.setScalar(.7+values.aN/180);r.nucleusB.scale.setScalar(.7+values.aN/180);}else{r.nucleusA.scale.setScalar(.7+values.aLeft/300);r.nucleusB.scale.setScalar(.7+values.aRight/300);}r.nucleusB.position.x=active==='nuclearEnergy'?1.9+Math.min(1,values.dm*5):1.6+Math.min(1,m*.08);r.energyArrow.setLength(Math.min(3,.4+(active==='nuclearEnergy'?values.dm*12:m*.05)),.2,.12);}
if(active==='chainReaction'){const n=Math.min(4,Math.max(1,values.generations)),k=Math.max(.5,values.multiplication);r.chainNodes.forEach((o,i)=>{const gen=Math.floor(i<1?0:Math.log2(i+1)),slot=i+1-Math.pow(2,gen);o.visible=gen<n&&slot<Math.max(1,Math.ceil(Math.pow(k,gen)));o.scale.setScalar(.8+.2*Math.sin(elapsed*2+i));});}
if(active==='nuclearPower'){const eta=values.effN/100,thermal=Math.max(.65,Math.min(1.8,values.thermalN/1000));r.powerBlocks[0].scale.y=thermal;r.powerBlocks[1].scale.y=.8+thermal*.4;r.powerBlocks[1].rotation.y=elapsed*1.2;r.powerBlocks[2].rotation.y=-elapsed*.8;r.powerBlocks[0].scale.y=.8+eta;r.powerBlocks[3].scale.x=.8+eta;}
if(active==='electrization'){const q1=values.qEl1,q2=values.qEl2,dist=values.rEl/20;r.chargeA.position.x=-Math.max(.7,dist*.7);r.chargeB.position.x=Math.max(.7,dist*.7);r.chargeA.scale.setScalar(.4+Math.abs(q1)/25);r.chargeB.scale.setScalar(.4+Math.abs(q2)/25);r.chargeField.forEach((o,i)=>o.setDirection(new THREE.Vector3(q1*q2>=0?1:-1,((i%3)-1)*.15,0).normalize()));}
if(active==='electroscope'){const ang=Math.min(.85,values.qScope/25);r.leafA.rotation.z=ang;r.leafB.rotation.z=-ang;}
if(active==='resistanceFactors'){const ratio=values.lenR/10;r.wire.material.color.setHSL(.08+Math.min(.25,values.rhoR/8),.62,.48);r.wire.scale.x=Math.max(.45,Math.min(2.2,ratio));r.wireTurns.forEach((o,i)=>{o.visible=i<Math.max(4,Math.min(24,Math.round(values.lenR/100*24)));o.scale.setScalar(Math.max(.5,Math.min(1.6,1/Math.sqrt(values.areaR))));});}
if(active==='electricSafety'){const current=values.uSafe/values.rSafe;r.fuse.material.color.set(current>values.iSafe?'#cf4d4d':'#c49a59');r.lamp.material.emissive=new THREE.Color(current>values.iSafe?'#333333':'#e5bd42');r.lamp.material.emissiveIntensity=current>values.iSafe?0:.4+Math.min(1,current/values.iSafe);}
if(active==='electricMotor'){r.rotor.rotation.x=elapsed*(values.bMotor*values.iMotor*values.lMotor*20);r.motorCoil.rotation.x=-r.rotor.rotation.x*1.3;}
d.renderer.render(d.scene,d.camera);return true;}
const drawBeforeMechanics3D=draw;draw=function(){if(active&&mechanics3DIds.includes(active)){ctx.clearRect(0,0,canvas.width,canvas.height);drawParameterReadout(canvas.clientWidth,canvas.clientHeight);drawComputedReadout(canvas.clientWidth,canvas.clientHeight);$('#clock').textContent=elapsed.toFixed(2)+' с';$('#timeScrub').value=(elapsed%30).toFixed(2);$('#timeScrubValue').textContent=(elapsed%30).toFixed(2)+' с';if(!drawMechanics3D()){drawBeforeMechanics3D();return;}return;}const el=document.getElementById('mechanics3DCanvas');if(el)el.style.display='none';drawBeforeMechanics3D();};
const resultsBeforeMechanics3D=updateResults;updateResults=function(){resultsBeforeMechanics3D();if(!active)return;const v=values;if(active==='pressureSolid')$('#result').textContent=pressureMode==='solid'?'p = F/S = '+(v.fp/(v.sp/10000)).toFixed(0)+' Па':'p = ρgh = '+(v.rh*10*v.hh).toFixed(0)+' Па';else if(active==='pascal')$('#result').textContent='p₁ = p₂ · F₂ = '+(v.fSmall*v.sLarge/v.sSmall).toFixed(1)+' Н';else if(active==='floating')$('#result').textContent='ρт/ρж = '+(v.rhoBody/v.rhoLiquid).toFixed(2)+' · '+(v.rhoBody<v.rhoLiquid?'тело плавает':v.rhoBody===v.rhoLiquid?'нейтральная плавучесть':'тело тонет');else if(active==='inertia')$('#result').textContent='a = F/m = '+(v.fIn/v.mIn).toFixed(2)+' м/с²';else if(active==='gravityWeight')$('#result').textContent='Fтяж = mg = '+(v.mG*v.gG).toFixed(2)+' Н';else if(active==='simpleMachines')$('#result').textContent=machineMode==='lever'?'Момент силы: M = F·l = '+(v.fSM*v.lSM).toFixed(1)+' Н·м':machineMode==='pulley'?(pulleyType==='fixed'?'Неподвижный блок: F = mg = '+(v.mSM*10).toFixed(1)+' Н':'Подвижный блок: F = mg/2 = '+(v.mSM*5).toFixed(1)+' Н'):'F = mg sin α = '+(v.mSM*10*Math.sin(v.angleSM*Math.PI/180)).toFixed(1)+' Н';else if(active==='heatTransfer')$('#result').textContent='ΔT = '+v.dtH+' °C · S = '+v.areaH.toFixed(1)+' м² · t = '+v.timeH+' с · '+({conductivity:'теплопроводность',convection:'конвекция',radiation:'излучение'}[heatMode]);else if(active==='humidity'){const ratio=v.rhoV/Math.max(.1,v.rhoMax),phi=Math.min(100,ratio*100);$('#result').textContent='φ = '+phi.toFixed(1)+'% · '+(ratio>=1?'насыщение достигнуто: начинается конденсация':'до насыщения: '+(100-phi).toFixed(1)+'%');}};
const requestedModel=new URLSearchParams(location.search).get('model');if(requestedModel&&catalog[requestedModel])setTimeout(()=>openModel(requestedModel),0);
})();
;(function(){const sup={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const fix=t=>t.replace(/(\d+(?:\.\d+)?)e([+-]?)(\d+)/g,(m,a,sg,e)=>a.replace('.',',')+'·10'+(sg==='-'?'⁻':'')+String(parseInt(e,10)).split('').map(c=>sup[c]).join(''));
const watch=()=>{['result','formula'].forEach(id=>{const el=document.getElementById(id);if(!el)return;new MutationObserver(()=>{const t=el.textContent;if(/\de[+-]?\d/.test(t)){const f=fix(t);if(f!==t)el.textContent=f;}}).observe(el,{childList:true,characterData:true,subtree:true});});};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();})();
