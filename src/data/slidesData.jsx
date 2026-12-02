const ZoomableImage = ({ src, alt, className }) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [isZoomedIn, setIsZoomedIn] = React.useState(false);

    React.useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                setIsZoomedIn(false);
            }
        };
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', handleEsc);
        }
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleEsc);
        };
    }, [isOpen]);

    return (
        <React.Fragment>
            <img
                src={src}
                alt={alt}
                className={`cursor-pointer transition-transform hover:scale-[1.02] ${className}`}
                onClick={() => setIsOpen(true)}
            />
            {isOpen && window.ReactDOM && window.ReactDOM.createPortal(
                <div
                    data-image-viewer-open="true"
                    className="fixed inset-0 z-[100000] bg-black/95 backdrop-blur-xl overflow-auto custom-scrollbar"
                    onClick={() => { setIsOpen(false); setIsZoomedIn(false); }}
                >
                    <div className={`min-h-full min-w-full flex ${isZoomedIn ? 'items-start justify-center' : 'items-center justify-center'} p-4 md:p-12`}>
                        <div className="relative">
                            <img
                                src={src}
                                alt={alt}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsZoomedIn(!isZoomedIn);
                                }}
                                className={`${isZoomedIn ? 'max-w-none w-[2000px] h-auto cursor-zoom-out' : 'max-w-[95vw] max-h-[90vh] cursor-zoom-in'} object-contain rounded-2xl shadow-[0_0_150px_rgba(0,0,0,0.9)] border border-white/5 bg-white p-2 md:p-4 transition-all duration-300`}
                            />
                        </div>
                    </div>

                    <button
                        onClick={(e) => { e.stopPropagation(); setIsOpen(false); setIsZoomedIn(false); }}
                        className="fixed top-6 right-6 lg:top-10 lg:right-10 bg-black/50 hover:bg-black/80 text-white p-4 rounded-full border border-white/20 hover:scale-110 transition-all shadow-2xl z-[100001] backdrop-blur-md"
                    >
                        <window.Icon name="X" size={32} />
                    </button>

                    {!isZoomedIn && (
                        <p className="fixed bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-[10px] md:text-sm font-bold tracking-[0.2em] uppercase select-none pointer-events-none bg-black/50 px-6 py-2 rounded-full backdrop-blur-md border border-white/10">
                            Click image to zoom in, anywhere else to close
                        </p>
                    )}
                </div>,
                document.body
            )}
        </React.Fragment>
    );
};

const DIAGRAMS = [
    {
        id: "context",
        title: "Context Diagram",
        label: "System Boundary",
        src: "src/assets/diagrams/context-diagram.png",
        alt: "SyncVet context diagram showing external actors and the system boundary",
        description: "Defines the system boundary and the external actors that exchange information with SyncVet.",
        icon: "Globe"
    },
    {
        id: "usecase",
        title: "Use Case Diagram",
        label: "Functional Mapping",
        src: "src/assets/diagrams/usecase-diagram.png",
        alt: "SyncVet use case diagram showing user roles and platform functions",
        description: "Maps the core functions available to field staff, pet owners, and CVO administrators.",
        icon: "Users"
    },
    {
        id: "dataflow",
        title: "Data Flow Diagram",
        label: "Process Logic",
        src: "src/assets/diagrams/dataflow-diagram.png",
        alt: "SyncVet data flow diagram showing records moving from capture to database",
        description: "Traces records from offline field capture through sync to the central database and forecast output.",
        icon: "Workflow"
    },
    {
        id: "architecture",
        title: "System Architecture",
        label: "Technical Stack",
        src: "src/assets/diagrams/system-architecture.png",
        alt: "SyncVet system architecture diagram showing app, portal, sync engine, and database layers",
        description: "Shows the mobile app, web portal, sync engine, database, and predictive engine layers.",
        icon: "Layers"
    },
    {
        id: "network",
        title: "Network Diagram",
        label: "Infrastructure",
        src: "src/assets/diagrams/network-diagram.png",
        alt: "SyncVet network diagram showing connected devices, cloud services, and CVO office",
        description: "Shows how devices, cloud services, and the CVO office connect to keep data available.",
        icon: "Network"
    },
    {
        id: "erd",
        title: "ER Diagram",
        label: "Data Model",
        src: "src/assets/diagrams/erd.png",
        alt: "SyncVet entity relationship diagram showing owner, animal, and service records",
        description: "Defines the core entities and relationships behind owner, animal, and service records.",
        icon: "Database"
    }
];

const clampDiagramZoom = (value) => Math.min(4, Math.max(0.5, Math.round(value * 100) / 100));

const DiagramGallery = () => {
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [isOpen, setIsOpen] = React.useState(false);
    const [zoom, setZoom] = React.useState(1);
    const [isDragging, setIsDragging] = React.useState(false);
    const scrollRef = React.useRef(null);
    const dragRef = React.useRef(null);

    const activeDiagram = DIAGRAMS[activeIndex];

    const changeDiagram = (nextIndex) => {
        const wrappedIndex = (nextIndex + DIAGRAMS.length) % DIAGRAMS.length;
        setActiveIndex(wrappedIndex);
        setZoom(1);
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = 0;
            scrollRef.current.scrollTop = 0;
        }
    };

    const stepZoom = (delta) => setZoom((previous) => clampDiagramZoom(previous + delta));

    React.useEffect(() => {
        DIAGRAMS.forEach((diagram) => {
            const image = new Image();
            image.src = diagram.src;
        });
    }, []);

    React.useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            const key = event.key;
            const handledKeys = ['Escape', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar', 'n', 'N', '+', '=', '-', '0'];
            if (!handledKeys.includes(key)) return;

            event.preventDefault();
            event.stopImmediatePropagation();

            if (key === 'Escape') setIsOpen(false);
            else if (key === 'ArrowLeft') changeDiagram(activeIndex - 1);
            else if (key === 'ArrowRight') changeDiagram(activeIndex + 1);
            else if (key === '0') setZoom(1);
            else if (key === '+' || key === '=') stepZoom(0.25);
            else if (key === '-') stepZoom(-0.25);
        };

        window.addEventListener('keydown', handleKeyDown, true);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown, true);
        };
    }, [isOpen, activeIndex]);

    const handlePointerDown = (event) => {
        if (zoom <= 1 || event.button !== 0 || event.target.closest('button')) return;
        dragRef.current = {
            x: event.clientX,
            y: event.clientY,
            left: scrollRef.current?.scrollLeft || 0,
            top: scrollRef.current?.scrollTop || 0
        };
        setIsDragging(true);
        scrollRef.current?.setPointerCapture?.(event.pointerId);
    };

    const handlePointerMove = (event) => {
        if (!dragRef.current || !scrollRef.current) return;
        scrollRef.current.scrollLeft = dragRef.current.left - (event.clientX - dragRef.current.x);
        scrollRef.current.scrollTop = dragRef.current.top - (event.clientY - dragRef.current.y);
    };

    const handlePointerUp = (event) => {
        dragRef.current = null;
        setIsDragging(false);
        if (scrollRef.current?.hasPointerCapture?.(event.pointerId)) {
            scrollRef.current.releasePointerCapture(event.pointerId);
        }
    };

    const lightboxButtonClass = "h-10 w-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/15 transition-all active:scale-95";

    return (
        <React.Fragment>
            <div className="mx-auto grid h-full min-h-0 max-h-full w-full max-w-[1500px] grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-4 py-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] lg:grid-rows-1">
                <aside data-aos="fade-right" className="flex min-h-0 flex-col pr-1">
                    <div className="shrink-0 px-1 pb-3 pt-1">
                        <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px]">Diagram Library</span>
                        <h3 className="mt-1 text-lg font-black uppercase tracking-tight text-foreground">System Views</h3>
                    </div>

                    <div className="flex min-h-0 gap-2 overflow-x-auto custom-scrollbar lg:flex-col lg:overflow-y-auto lg:pr-1" role="tablist" aria-label="System diagrams">
                        {DIAGRAMS.map((diagram, index) => {
                            const isActive = index === activeIndex;
                            return (
                                <button
                                    key={diagram.id}
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => changeDiagram(index)}
                                    className={`group flex w-[190px] shrink-0 items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all duration-300 active:scale-[0.98] lg:w-full ${
                                        isActive
                                            ? 'border-primary bg-primary text-primary-foreground shadow-lg'
                                            : 'border-transparent bg-transparent text-muted-foreground hover:border-primary/20 hover:bg-muted/40 hover:text-foreground'
                                    }`}
                                >
                                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                        isActive ? 'bg-white/15 text-white' : 'bg-primary/10 text-primary group-hover:bg-primary/20'
                                    }`}>
                                        <window.Icon name={diagram.icon} size={18} />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-[11px] font-black uppercase tracking-tight">{diagram.title}</span>
                                        <span className={`block truncate text-[9px] font-bold uppercase tracking-widest ${isActive ? 'text-white/60' : 'text-muted-foreground/70'}`}>
                                            {diagram.label}
                                        </span>
                                    </span>
                                    <span className={`text-[10px] font-black tabular-nums ${isActive ? 'text-white/60' : 'text-muted-foreground/40'}`}>
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="hidden shrink-0 items-center justify-between px-1 pt-3 lg:flex">
                        <button
                            onClick={() => changeDiagram(activeIndex - 1)}
                            aria-label="Previous diagram"
                            className="h-9 w-9 rounded-lg flex items-center justify-center border border-border bg-muted/30 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all active:scale-95"
                        >
                            <window.Icon name="ChevronLeft" size={18} />
                        </button>
                        <span className="text-[10px] font-black tracking-widest text-muted-foreground tabular-nums">
                            {activeIndex + 1} / {DIAGRAMS.length}
                        </span>
                        <button
                            onClick={() => changeDiagram(activeIndex + 1)}
                            aria-label="Next diagram"
                            className="h-9 w-9 rounded-lg flex items-center justify-center border border-border bg-muted/30 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all active:scale-95"
                        >
                            <window.Icon name="ChevronRight" size={18} />
                        </button>
                    </div>
                </aside>

                <section data-aos="zoom-in" className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-premium">
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/20 px-5 py-4">
                        <div className="min-w-0">
                            <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px]">{activeDiagram.label}</span>
                            <h3 className="mt-1 truncate text-xl md:text-2xl font-black uppercase tracking-tight text-foreground">{activeDiagram.title}</h3>
                        </div>
                        <span className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-primary tabular-nums">
                            {String(activeIndex + 1).padStart(2, '0')} / {String(DIAGRAMS.length).padStart(2, '0')}
                        </span>
                    </div>

                    <button
                        onClick={() => setIsOpen(true)}
                        aria-label={`Open ${activeDiagram.title} in full-screen zoom viewer`}
                        className="group relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-white p-3 md:p-6"
                    >
                        <img
                            key={activeDiagram.id}
                            src={activeDiagram.src}
                            alt={activeDiagram.alt}
                            draggable={false}
                            className="h-full w-full select-none object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                        />
                        <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white opacity-70 backdrop-blur-md transition-all group-hover:scale-110 group-hover:opacity-100">
                            <window.Icon name="Maximize2" size={18} />
                        </span>
                    </button>

                    <div className="shrink-0 border-t border-border bg-muted/20 px-5 py-3">
                        <p className="text-xs md:text-sm font-medium leading-snug text-muted-foreground">
                            {activeDiagram.description}
                        </p>
                    </div>
                </section>
            </div>

            {isOpen && window.ReactDOM.createPortal(
                <div
                    ref={scrollRef}
                    data-image-viewer-open="true"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className={`fixed inset-0 z-[100000] flex flex-col overflow-auto custom-scrollbar bg-black/95 text-white backdrop-blur-xl ${
                        isDragging && zoom > 1 ? 'cursor-grabbing' : zoom > 1 ? 'cursor-grab' : 'cursor-default'
                    }`}
                >
                    <div className="flex flex-1 items-start justify-start px-4 pb-20 pt-4 md:px-10 md:pb-24 md:pt-10">
                        <img
                            key={activeDiagram.id}
                            src={activeDiagram.src}
                            alt={activeDiagram.alt}
                            draggable={false}
                            onDoubleClick={() => setZoom(1)}
                            style={{ width: `${zoom * 100}%`, maxWidth: 'none' }}
                            className="m-auto h-auto select-none rounded-lg bg-white shadow-[0_0_120px_rgba(0,0,0,0.8)]"
                        />
                    </div>

                </div>,
                document.body
            )}

            {isOpen && window.ReactDOM.createPortal(
                <div
                    data-image-viewer-controls="true"
                    className="fixed bottom-0 left-1/2 z-[100001] flex w-fit max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-t-xl border border-b-0 border-white/10 bg-black/75 px-4 py-3 backdrop-blur-md"
                    onPointerDown={(event) => event.stopPropagation()}
                >
                    <button onClick={() => changeDiagram(activeIndex - 1)} aria-label="Previous diagram" className={lightboxButtonClass}>
                        <window.Icon name="ChevronLeft" size={20} />
                    </button>
                    <button onClick={() => stepZoom(-0.25)} aria-label="Zoom out" className={lightboxButtonClass}>
                        <window.Icon name="ZoomOut" size={20} />
                    </button>
                    <span className="min-w-[64px] text-center text-sm font-black tracking-wider tabular-nums">{Math.round(zoom * 100)}%</span>
                    <button onClick={() => stepZoom(0.25)} aria-label="Zoom in" className={lightboxButtonClass}>
                        <window.Icon name="ZoomIn" size={20} />
                    </button>
                    <button onClick={() => setZoom(1)} aria-label="Fit diagram to screen" className={lightboxButtonClass}>
                        <window.Icon name="RotateCcw" size={18} />
                    </button>
                    <button onClick={() => changeDiagram(activeIndex + 1)} aria-label="Next diagram" className={lightboxButtonClass}>
                        <window.Icon name="ChevronRight" size={20} />
                    </button>
                    <button
                        onClick={() => setIsOpen(false)}
                        aria-label="Close full-screen viewer"
                        className="h-10 w-10 rounded-full flex items-center justify-center bg-destructive/80 hover:bg-destructive transition-all active:scale-95"
                    >
                        <window.Icon name="X" size={22} />
                    </button>
                </div>,
                document.body
            )}
        </React.Fragment>
    );
};

const TEAM_MEMBERS = [
    { name: "Kayla Marie Labial", role: "System Analyst", photo: "src/assets/profile/kayla.jpg" },
    { name: "Neil Dime", role: "Backend Developer", photo: "src/assets/profile/neil.png" },
    { name: "Liel Princes Calo", role: "Technical Author", photo: "src/assets/profile/liel.jpg" },
    { name: "Dave Adryanne Salem", role: "Frontend Developer", photo: "src/assets/profile/dave.JPG" },
    { name: "Tirso Louise Gaccion", role: "Database Administrator", photo: "src/assets/profile/tirso.JPG" }
];

const TEAM_ADVISER = {
    name: "Dr. Paul Joseph Estrera",
    role: "Our Adviser",
    photo: "src/assets/profile/SirEstrera.jpg"
};

window.slidesData = [
    {
        id: "title",
        title: "SyncVet Overview",
        content: (
            <div className="flex flex-col items-center justify-center text-center max-w-4xl mx-auto py-12 relative">
                {/* Visual Accent */}
                <div data-aos="zoom-in" className="mb-10 relative">
                    <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full animate-pulse-slow"></div>
                    <div className="relative w-24 h-24 bg-white/95 border border-white/10 rounded-2xl flex items-center justify-center shadow-sm p-3">
                        <img src="src/icons/logo-dark.png" alt="SyncVet logo" className="w-full h-full object-contain" />
                    </div>
                </div>

                <h1 data-aos="fade-up" data-aos-delay="100" className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-none mb-6">
                    <span className="text-foreground">Sync</span>
                    <span className="text-primary">Vet</span>
                </h1>

                <p data-aos="fade-up" data-aos-delay="200" className="text-lg md:text-xl lg:text-2xl text-muted-foreground font-medium max-w-5xl px-6 leading-tight mb-10">
                    A Web and Mobile-Based <span className="text-foreground font-bold">Animal Health Management System</span> with <span className="text-primary font-black uppercase tracking-tight">Predictive Resource Forecasting</span> for the Cagayan de Oro City Veterinary Office
                </p>

                <div data-aos="fade-up" data-aos-delay="300">
                    <a
                        href="https://docs.google.com/document/d/1JWhOPdPINqqrwYysYh_Aunkdk3UicRt1wlWkpELnY3Q/edit?usp=sharing"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-3 px-8 py-3 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground rounded-full font-black tracking-[0.2em] uppercase text-[10px] border border-white/10 hover:border-white/20 transition-all duration-300 active:scale-95 group backdrop-blur-md"
                    >
                        <window.Icon name="FileText" size={16} className="group-hover:rotate-12 transition-transform" />
                        <span>View Documentation</span>
                    </a>
                </div>
            </div>
        ),
        notes: "Good morning/afternoon, panel members and everyone present. My name is Jungkook, and today I will be presenting our capstone project titled SyncVet..."
    },
    {
        id: "team",
        title: "The Research Team",
        content: (
            <div className="max-w-6xl mx-auto w-full">
                <article
                    data-aos="fade-down"
                    className="group relative mx-auto mb-6 md:mb-7 w-full max-w-3xl overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/15 via-card to-card py-6 px-7 md:px-10 flex items-center gap-6 md:gap-8"
                >
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.04]" />
                    <window.Icon name="GraduationCap" size={160} className="pointer-events-none absolute -right-7 -top-10 text-primary/10 group-hover:rotate-6 transition-transform duration-1000" />
                    <div className="relative shrink-0">
                        <div className="absolute inset-0 rounded-xl bg-primary/20 blur-xl" />
                        <img
                            src={TEAM_ADVISER.photo}
                            alt={TEAM_ADVISER.name}
                            className="relative h-24 w-24 md:h-28 md:w-28 rounded-xl object-cover object-top border-2 border-white/80 shadow-sm ring-2 ring-primary/30"
                        />
                    </div>
                    <div className="relative z-10 flex flex-col text-left">
                        <span className="text-xs font-black uppercase tracking-[0.25em] text-primary mb-2">{TEAM_ADVISER.role}</span>
                        <h3 className="text-2xl md:text-3xl font-black text-foreground leading-tight">{TEAM_ADVISER.name}</h3>
                    </div>
                </article>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
                    {TEAM_MEMBERS.map((member, index) => (
                        <article
                            key={member.name}
                            data-aos="fade-up"
                            data-aos-delay={index * 70}
                            className="group relative overflow-hidden rounded-2xl border border-border bg-card py-4 px-3 flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
                        >
                            <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.04]" />
                            <window.Icon name="PawPrint" size={84} className="pointer-events-none absolute -right-7 -top-7 text-primary/5 group-hover:rotate-12 transition-transform duration-1000" />
                            <div className="relative mb-3">
                                <div className="absolute inset-0 rounded-xl bg-primary/10 blur-lg group-hover:bg-primary/20 transition-colors" />
                                <img
                                    src={member.photo}
                                    alt={member.name}
                                    className="relative h-20 w-20 md:h-24 md:w-24 rounded-xl object-cover object-top border-2 border-white/80 shadow-sm ring-2 ring-primary/20"
                                />
                            </div>
                            <span className="relative z-10 text-[9px] font-black uppercase tracking-[0.18em] text-primary/80 mb-1.5 leading-tight">{member.role}</span>
                            <h3 className="relative z-10 text-base md:text-lg font-black text-foreground leading-tight">{member.name}</h3>
                        </article>
                    ))}
                </div>
            </div>
        ),
        notes: "Before we begin, allow us to introduce the people behind SyncVet: our System Analyst Kayla Marie Labial, Backend Developer Neil Dime, Technical Author Liel Princes Calo, Frontend Developer Dave Adryanne Salem, and Database Administrator Tirso Louise Gaccion — all under the guidance of our adviser, Dr. Paul Joseph Estrera."
    },
    {
        id: "background",
        title: "Background of the Study",
        content: (
            <div className="max-w-6xl mx-auto w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4 items-stretch">
                    {/* Global Impact - Focused Hero */}
                    <div data-aos="fade-right" className="relative overflow-hidden rounded-3xl border border-destructive/20 bg-gradient-to-br from-destructive/15 via-card/80 to-card/40 p-8 flex flex-col justify-center group">
                        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.05]" />
                        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-destructive/10 blur-3xl" />
                        <window.Icon name="Globe" size={120} className="pointer-events-none absolute -right-8 -top-8 text-destructive/5 opacity-40 group-hover:rotate-12 transition-transform duration-1000" />
                        <div className="relative z-10">
                            <span className="text-destructive font-black uppercase tracking-[0.4em] text-[10px] mb-6 block border-l-2 border-destructive pl-4">Global Crisis</span>
                            <div className="flex flex-col gap-2">
                                <h3 className="text-6xl font-black text-foreground tracking-tighter">59k</h3>
                                <p className="text-xl font-bold text-foreground/90 leading-tight">Human rabies deaths annually worldwide.</p>
                            </div>
                            <p className="text-sm text-muted-foreground mt-4 font-medium opacity-80 italic">Underserved communities are the most vulnerable.</p>
                        </div>
                    </div>

                    {/* National Context - Integrated Stats */}
                    <div data-aos="fade-up" data-aos-delay="100" className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card/80 to-card/40 p-8 flex flex-col justify-center group">
                        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.05]" />
                        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
                        <window.Icon name="Syringe" size={120} className="pointer-events-none absolute -right-6 -top-8 text-primary/5 opacity-50 group-hover:rotate-12 transition-transform duration-1000" />
                        <div className="relative z-10">
                            <span className="text-primary font-black uppercase tracking-[0.4em] text-[10px] mb-6 block border-l-2 border-primary pl-4">National Scope</span>
                            <div className="flex flex-col gap-6">
                                <div className="flex flex-col gap-1">
                                    <h4 className="text-4xl font-black text-foreground">4.0M</h4>
                                    <p className="text-sm md:text-base text-muted-foreground font-medium leading-snug">Animal bite cases recorded in the Philippines every year.</p>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <h4 className="text-4xl font-black text-primary">76%</h4>
                                    <p className="text-sm md:text-base text-muted-foreground font-medium leading-snug">Of bites come from owned but unvaccinated pets.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Local Challenge - Problem Statement */}
                    <div data-aos="fade-left" data-aos-delay="200" className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-muted/40 via-card/80 to-card/40 p-8 flex flex-col justify-center group">
                        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.05]" />
                        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/5 blur-3xl" />
                        <div className="relative z-10">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 shadow-sm group-hover:rotate-6 transition-transform">
                                <window.Icon name="Landmark" size={24} />
                            </div>
                            <span className="text-muted-foreground font-black uppercase tracking-[0.4em] text-[10px] mb-4 block">The LGU Reality</span>
                            <p className="text-lg md:text-xl font-bold text-foreground leading-snug">
                                Local Government Units (LGUs) struggle with <span className="text-primary font-black underline decoration-4 underline-offset-4">fragmented records</span> and critical data delays.
                            </p>
                            <div className="mt-8 pt-6 border-t border-border flex items-center gap-3">
                                <window.Icon name="FileWarning" size={16} className="text-destructive" />
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Manual Inefficiency</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        ),
        notes: "Globally, rabies causes 59,000 deaths. In the PH, we have 4M animal bites. 76% from owned pets. CVO operations rely on paper..."
    },
    {
        id: "problem",
        title: "Statement of the Problem",
        content: (
            <div className="flex flex-col gap-6 pt-4 max-w-6xl mx-auto w-full">
                {/* General Problem */}
                <div data-aos="fade-right" className="relative overflow-hidden p-6 md:p-8 rounded-2xl bg-gradient-to-br from-primary/10 via-card/80 to-card/40 border border-primary/20 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-6 shrink-0">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.05]" />
                    <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
                    <div className="relative z-10 bg-primary/10 p-4 rounded-lg shrink-0 text-primary border border-primary/20">
                        <window.Icon name="Target" size={32} />
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-primary font-black uppercase tracking-[0.2em] text-[10px] mb-2">General Problem</h3>
                        <p className="text-lg md:text-xl font-bold text-foreground leading-snug tracking-tight">The <span className="text-primary font-black">City Veterinary Office (CVO) of Cagayan de Oro City</span> has no integrated digital records system, so field and office processes stay disconnected, records risk being lost, and reports are delayed.</p>
                    </div>
                </div>

                {/* Specific Problems */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                        { title: "Field Data Loss", icon: "FileWarning" },
                        { title: "No Real-Time Sync", icon: "WifiOff" },
                        { title: "One Pet at a Time", icon: "PawPrint" },
                        { title: "Separate Service Records", icon: "Files" },
                        { title: "Slow, Error-Prone Reports", icon: "ClipboardList" },
                        { title: "No Forecasting Tools", icon: "Brain" }
                    ].map((p, i) => (
                        <div key={i} data-aos="fade-up" data-aos-delay={`${i * 100}`} className="group relative overflow-hidden flex items-center gap-4 p-5 md:p-6 rounded-2xl bg-gradient-to-br from-card/90 to-muted/20 border border-border/70 hover:border-primary/30 transition-all duration-300">
                            <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.04]" />
                            <div className="relative z-10 w-11 h-11 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-primary group-hover:scale-105 transition-transform">
                                <window.Icon name={p.icon} size={22} />
                            </div>
                            <h4 className="relative z-10 font-black text-foreground text-base md:text-lg tracking-tight uppercase">{p.title}</h4>
                        </div>
                    ))}
                </div>
            </div>
        ),
        notes: "Our research identified one general problem and six specific problems. The CVO has no integrated digital records system, so field and office processes stay disconnected, records risk being lost, and reports are delayed. These break down into field data loss, no real-time sync, single-pet registration, separate service records, slow and error-prone reports, and no forecasting tools."
    },
    {
        id: "objectives",
        title: "Objectives of the Study",
        content: (
            <div className="flex flex-col gap-10 pt-4 max-w-6xl mx-auto w-full">
                <div data-aos="zoom-in" className="bg-primary/5 p-8 rounded-xl border border-primary/20 text-center relative">
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Main Goal</div>
                    <p className="text-xl md:text-2xl font-bold text-foreground leading-relaxed max-w-4xl mx-auto">
                        To design, develop, and test a real-time mobile and web animal health management system with <span className="text-primary underline decoration-2 underline-offset-4">predictive resource forecasting</span> for the CDO-CVO.
                    </p>
                </div>
                <div className="relative">
                    <div className="pointer-events-none absolute inset-x-16 top-1/2 hidden md:block h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                    <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5">
                        {[
                            { action: "DESIGN", icon: "PenTool" },
                            { action: "DEVELOP", icon: "Code2" },
                            { action: "TEST", icon: "TestTube" }
                        ].map((obj, i) => (
                            <div key={i} data-aos="fade-up" data-aos-delay={`${i * 150}`} className="group relative overflow-hidden min-h-[210px] md:min-h-[240px] flex flex-col justify-between p-7 md:p-8 rounded-3xl border border-border bg-gradient-to-b from-card to-muted/10 shadow-sm transition-all duration-300 hover:border-primary/40 hover:-translate-y-1 hover:shadow-xl">
                                <span className="pointer-events-none absolute -right-3 -top-8 text-[110px] font-black leading-none text-foreground/[0.04] select-none transition-colors duration-300 group-hover:text-primary/10">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <div className="relative z-10 flex items-start justify-between gap-3">
                                    <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                                        <window.Icon name={obj.icon} size={26} />
                                    </div>
                                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground/50">Objective {String(i + 1).padStart(2, "0")}</span>
                                </div>
                                <div className="relative z-10">
                                    <h3 className="text-2xl md:text-3xl font-black text-foreground tracking-tight uppercase leading-none">{obj.action}</h3>
                                    <div className="mt-4 h-1 w-10 rounded-full bg-primary/30 transition-all duration-500 group-hover:w-full group-hover:bg-primary" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        ),
        notes: "Our general objective is to design, develop, and test SyncVet..."
    },
    {
        id: "significance",
        title: "Significance of the Study",
        content: (
            <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">
                {/* Direct Stakeholders */}
                <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-card to-card p-6 md:p-8">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.04]" />
                    <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-6">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary">
                                <window.Icon name="Users" size={18} />
                            </span>
                            <span className="text-[10px] font-black uppercase tracking-[0.35em] text-primary">Direct Stakeholders</span>
                            <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
                            <span className="text-[10px] font-black tracking-[0.25em] text-muted-foreground/50">01 — 03</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                { title: "City Vet Office", icon: "Building2" },
                                { title: "Veterinary Staff", icon: "Stethoscope" },
                                { title: "Pet Owners", icon: "Heart" }
                            ].map((item, i) => (
                                <div key={i} data-aos="fade-up" data-aos-delay={`${i * 100}`} className="group relative overflow-hidden min-h-[150px] flex flex-col justify-between p-6 rounded-2xl border border-border/70 bg-gradient-to-b from-card to-muted/10 shadow-sm transition-all duration-300 hover:border-primary/40 hover:-translate-y-1 hover:shadow-lg">
                                    <span className="pointer-events-none absolute -right-2 -top-6 text-[86px] font-black leading-none text-foreground/[0.04] select-none transition-colors duration-300 group-hover:text-primary/10">
                                        {String(i + 1).padStart(2, "0")}
                                    </span>
                                    <div className="relative z-10 w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-sm transition-transform duration-300 group-hover:rotate-6">
                                        <window.Icon name={item.icon} size={24} />
                                    </div>
                                    <h4 className="relative z-10 text-base md:text-lg font-black text-foreground tracking-tight uppercase leading-tight">{item.title}</h4>
                                    <div className="absolute bottom-0 left-0 h-1 w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Extended Impact */}
                <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card via-card to-muted/20 p-6 md:p-8">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.03]" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-6">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary">
                                <window.Icon name="Layers" size={18} />
                            </span>
                            <span className="text-[10px] font-black uppercase tracking-[0.35em] text-primary">Extended Impact</span>
                            <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
                            <span className="text-[10px] font-black tracking-[0.25em] text-muted-foreground/50">04 — 05</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { title: "Policymakers", icon: "PieChart" },
                                { title: "Future Researchers", icon: "GraduationCap" }
                            ].map((item, i) => (
                                <div key={i} data-aos="fade-up" data-aos-delay={`${(i + 3) * 100}`} className="group relative overflow-hidden flex items-center gap-5 p-5 md:p-6 rounded-2xl border border-border/70 bg-card/90 shadow-sm transition-all duration-300 hover:border-primary/40 hover:shadow-lg">
                                    <span className="pointer-events-none absolute -right-1 -top-7 text-[80px] font-black leading-none text-foreground/[0.04] select-none transition-colors duration-300 group-hover:text-primary/10">
                                        {String(i + 4).padStart(2, "0")}
                                    </span>
                                    <div className="relative z-10 w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 transition-transform duration-300 group-hover:scale-105">
                                        <window.Icon name={item.icon} size={26} />
                                    </div>
                                    <h4 className="relative z-10 flex-1 text-base md:text-lg font-black text-foreground tracking-tight uppercase leading-tight">{item.title}</h4>
                                    <window.Icon name="ArrowUpRight" size={18} className="relative z-10 text-muted-foreground/40 transition-colors duration-300 group-hover:text-primary" />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        ),
        notes: "SyncVet is significant to multiple groups of stakeholders..."
    },
    {
        id: "scope",
        title: "Scope & Limitations",
        content: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 items-stretch max-w-6xl mx-auto w-full">
                <div data-aos="fade-right" className="bg-card p-6 md:p-8 rounded-2xl border border-border shadow-sm h-full flex flex-col">
                    <div className="flex items-center gap-4 mb-6 border-b border-border pb-6">
                        <div className="bg-primary/5 p-3 rounded-xl border border-primary/10">
                            <window.Icon name="CheckCircle2" size={24} className="text-primary" />
                        </div>
                        <h3 className="text-lg md:text-xl font-black text-foreground tracking-widest uppercase">Scope</h3>
                    </div>
                    <ul className="space-y-2">
                        {[
                            "React Native mobile app & Web Admin portal",
                            "Supports dogs and cats only",
                            "Covers urban & peri-urban barangays in CDO",
                            "Offline field capture & walk-in records",
                            "Batch registration & QR pet passports",
                            "Current-month forecasting using past-month data"
                        ].map((item, i) => (
                            <li key={i} className="flex gap-4 text-foreground font-medium items-center p-3 hover:bg-muted/30 transition-colors rounded-xl">
                                <window.Icon name="Check" size={14} className="text-primary shrink-0" />
                                <span className="text-sm md:text-base leading-snug">{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div data-aos="fade-left" data-aos-delay="100" className="bg-card p-6 md:p-8 rounded-2xl border border-border shadow-sm h-full flex flex-col">
                    <div className="flex items-center gap-4 mb-6 border-b border-border pb-6">
                        <div className="bg-muted p-3 rounded-xl border border-border">
                            <window.Icon name="XCircle" size={24} className="text-muted-foreground" />
                        </div>
                        <h3 className="text-lg md:text-xl font-black text-muted-foreground tracking-widest uppercase">Limitations</h3>
                    </div>
                    <ul className="space-y-2">
                        {[
                            "Geographically limited to Cagayan de Oro City",
                            "Phil-AHIS national integration not implemented",
                            "Assumes minimum digital literacy & device access",
                            "Does not measure long-term epidemiological impact"
                        ].map((item, i) => (
                            <li key={i} className="flex gap-4 text-muted-foreground font-medium items-center p-3 hover:bg-muted/30 transition-colors rounded-xl">
                                <window.Icon name="Slash" size={12} className="text-muted-foreground/40 shrink-0" />
                                <span className="text-sm md:text-base leading-snug opacity-70">{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        ),
        notes: "Let me now clarify what the study covers and where its boundaries lie..."
    },
    // {
    //     id: "features",
    //     title: "Key Features of SyncVet",
    //     content: (
    //         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-4 max-w-6xl mx-auto w-full">
    //             {[
    //                 { icon: "Smartphone", title: "React Native App", text: "Primary field tool for staff and owners." },
    //                 { icon: "LayoutDashboard", title: "Web Portal", text: "Command center for CVO managers." },
    //                 { icon: "RefreshCw", title: "Real-Time Sync", text: "Cloud-based instant data transfer." },
    //                 { icon: "Layers", title: "Batch Pet Entry", text: "Register multiple pets in one session." },
    //                 { icon: "QrCode", title: "Digital Passport", text: "QR lookup for vaccination history." },
    //                 { icon: "WifiOff", title: "Offline-First", text: "Local storage queued for later sync." },
    //             ].map((f, i) => (
    //                 <div key={i} data-aos="zoom-in" data-aos-delay={`${i * 100}`} className={`bento-card p-8 md:p-10 rounded-lg group`}>
    //                     <div className="bg-muted shadow-inner border border-border w-16 h-16 rounded-md flex items-center justify-center text-primary mb-6 group-hover:scale-110 group-hover:text-primary-foreground group-hover:bg-primary transition-all duration-300">
    //                         <window.Icon name={f.icon} size={32} />
    //                     </div>
    //                     <h4 className="font-black text-card-foreground text-xl md:text-2xl mb-3 tracking-tight">{f.title}</h4>
    //                     <p className="text-base text-muted-foreground leading-relaxed font-medium">{f.text}</p>
    //                 </div>
    //             ))}
    //         </div>
    //     ),
    //     notes: "Now let me walk you through the key features..."
    // },
    {
        id: "comparison",
        title: "Related Systems Comparison",
        content: (
            <div className="max-w-6xl mx-auto w-full flex flex-col gap-5">
                {/* Existing Related Systems */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        { name: "RabDash", tag: "Rabies Surveillance", icon: "Activity", desc: "A rabies data analytics dashboard used in Davao City, focused on online vaccination surveillance." },
                        { name: "Pawnec", tag: "Private Clinics", icon: "Stethoscope", desc: "A clinic-centric pet health platform for private urban practices, built around continuous internet access." },
                        { name: "RADSS", tag: "National Reporting", icon: "Globe2", desc: "The national animal health reporting system under PhilAHIS, designed for browser-based official reporting." },
                        { name: "VetCloud", tag: "Commercial Suite", icon: "Cloud", desc: "A commercial veterinary clinic management suite with cloud-based records and subscription pricing." }
                    ].map((sys, i) => (
                        <div key={i} data-aos="fade-up" data-aos-delay={`${i * 100}`} className="group relative overflow-hidden flex flex-col gap-4 p-5 md:p-6 rounded-2xl border border-border/70 bg-gradient-to-br from-card to-muted/10 shadow-sm transition-all duration-300 hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-md">
                            <span className="pointer-events-none absolute -right-1 -top-7 text-[76px] font-black leading-none text-foreground/[0.04] select-none transition-colors duration-300 group-hover:text-primary/10">
                                {String(i + 1).padStart(2, "0")}
                            </span>
                            <div className="relative z-10 flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 transition-transform duration-300 group-hover:scale-105">
                                    <window.Icon name={sys.icon} size={22} />
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-base md:text-lg font-black text-foreground tracking-tight uppercase leading-none">{sys.name}</h4>
                                    <span className="text-[9px] font-black uppercase tracking-[0.25em] text-primary/70">{sys.tag}</span>
                                </div>
                            </div>
                            <p className="relative z-10 text-sm text-muted-foreground font-medium leading-relaxed">{sys.desc}</p>
                        </div>
                    ))}
                </div>

                {/* Proposed System */}
                <div data-aos="fade-up" data-aos-delay="400" className="group relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/15 via-card to-card p-6 md:p-8 shadow-lg">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.05]" />
                    <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
                    <div className="pointer-events-none absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-primary via-primary/60 to-transparent" />
                    <span className="pointer-events-none absolute -right-2 -top-10 text-[140px] font-black leading-none text-primary/[0.06] select-none transition-colors duration-300 group-hover:text-primary/10">
                        05
                    </span>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-7">
                        <div className="relative shrink-0">
                            <div className="absolute inset-0 rounded-2xl bg-primary/40 blur-xl transition-opacity duration-300 group-hover:opacity-100 opacity-70" />
                            <div className="relative w-[72px] h-[72px] rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border border-primary/30 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                                <window.Icon name="PawPrint" size={32} />
                            </div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h4 className="text-2xl md:text-3xl font-black text-foreground tracking-tight uppercase leading-none">SyncVet</h4>
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-primary-foreground bg-primary px-3 py-1 rounded-full shadow-sm">Proposed System</span>
                            </div>
                            <p className="text-sm md:text-base text-muted-foreground font-medium leading-relaxed max-w-3xl">
                                An offline-first mobile and web system for LGU field operations, real-time records, and predictive resource planning.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        ),
        notes: "We reviewed several related systems. RabDash is an online rabies surveillance dashboard used in Davao City. Pawnec is a clinic-centric platform for private practices. RADSS is the national browser-based reporting system under PhilAHIS. VetCloud is a commercial cloud clinic suite. SyncVet is our proposed offline-first system built for LGU field operations."
    },
    {
        id: "methodology",
        title: "Software Development Methodology",
        content: (
            <div className="flex flex-col gap-8 pt-4 max-w-6xl mx-auto w-full">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Left Side: Framework & Process */}
                    <div className="space-y-10">
                        <div data-aos="fade-right">
                            <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px] mb-3 block">Development Framework</span>
                            <h3 className="text-4xl font-black text-foreground tracking-tighter uppercase mb-4">Agile Scrum</h3>
                            <p className="text-muted-foreground font-medium leading-relaxed">
                                Iterative development through <span className="text-primary font-bold">2-week Sprints</span> for rapid prototyping and continuous testing.
                            </p>
                        </div>

                        {/* Scrum Roles - Minimalist */}
                        <div data-aos="fade-right" data-aos-delay="100" className="space-y-4">
                            <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] border-l-2 border-primary pl-4">Team Roles</h4>
                            <div className="flex flex-wrap gap-3">
                                {["Scrum Master", "Full-Stack Dev", "UI/UX Designer", "QA Specialist"].map((role, i) => (
                                    <div key={i} className="px-4 py-2 bg-card border border-border rounded-full text-xs font-bold text-foreground">
                                        {role}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Sprint Lifecycle - Simple List */}
                        <div data-aos="fade-right" data-aos-delay="200" className="space-y-4">
                            <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] border-l-2 border-primary pl-4">Sprint Cycle</h4>
                            <div className="grid grid-cols-2 gap-4">
                                {["Planning", "Development", "Stand-ups", "Review & Retro"].map((step, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                        <span className="text-sm font-bold text-foreground/80 uppercase tracking-wide">{step}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Visual Aid & Backlog */}
                    <div className="space-y-8">
                        <div data-aos="zoom-in" className="bg-card p-3 rounded-2xl border border-border shadow-soft relative overflow-hidden group">
                            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                            <ZoomableImage src="src/assets/scrumagile.jpg" alt="Scrum Methodology" className="w-full h-auto object-contain rounded-xl" />
                        </div>

                        <div data-aos="fade-up" className="bg-primary/5 border border-primary/10 p-6 rounded-2xl">
                            <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-4">Core Backlog</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
                                {["Offline-First Mobile", "Admin Dashboard", "QR Pet Passports", "ML Forecasting"].map((item, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-tight">
                                        <window.Icon name="ChevronRight" size={14} className="text-primary" />
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        ),
        notes: "We adopted Agile Scrum for its iterative nature. Our 2-week sprints allowed us to handle complex offline-sync requirements. Roles were clearly defined, and our product backlog focused on the core features like offline capture and QR passports."
    },
    {
        id: "diagrams",
        title: "System Diagrams",
        content: <DiagramGallery />,
        notes: "We can switch between the context, use case, data flow, architecture, network, and ER diagrams from this one slide. The use case view highlights the primary functions available to field staff, pet owners, and CVO admins. The data flow view shows offline field records syncing to the central database and using past-month data for forecasts. The architecture view explains the mobile app, web portal, offline-first sync engine, and predictive engine. Open the full-screen viewer whenever the panel needs a closer look."
    },
    {
        id: "requirements",
        title: "System Requirements",
        content: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 max-w-6xl mx-auto w-full">
                {/* Hardware Section */}
                <div data-aos="fade-right" className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="bg-primary/10 p-2 rounded-lg text-primary">
                            <window.Icon name="Cpu" size={24} />
                        </div>
                        <h3 className="text-xl font-black text-foreground tracking-tight uppercase">3.4 Hardware Requirements</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-5 bg-card border border-border rounded-2xl hover:border-primary/30 transition-colors group">
                            <h4 className="text-primary font-bold text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
                                <window.Icon name="Smartphone" size={14} /> Mobile App & Field Deployment
                            </h4>
                            <ul className="space-y-2">
                                {["Android OS v10 or higher", "3GB+ RAM | 32GB+ Internal Storage", "Stable Offline Capture Performance"].map((item, i) => (
                                    <li key={i} className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-primary/40" /> {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="p-5 bg-card border border-border rounded-2xl hover:border-primary/30 transition-colors">
                            <h4 className="text-primary font-bold text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
                                <window.Icon name="Monitor" size={14} /> Admin Web Portal
                            </h4>
                            <ul className="space-y-2">
                                {["AMD Ryzen 5 / Intel Core i5+", "8GB+ RAM | 256GB SSD Storage", "Stable Internet Connection"].map((item, i) => (
                                    <li key={i} className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <div className="w-1 h-1 rounded-full bg-primary/40" /> {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Software Section */}
                <div data-aos="fade-left" className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="bg-primary/10 p-2 rounded-lg text-primary">
                            <window.Icon name="Code2" size={24} />
                        </div>
                        <h3 className="text-xl font-black text-foreground tracking-tight uppercase">3.5 Software Requirements</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { name: "React Native", icon: "Layers", desc: "Android Mobile App" },
                            { name: "Next.js", icon: "Globe", desc: "Admin Web Portal" },
                            { name: "Supabase", icon: "Database", desc: "Backend & Real-time" },
                            { name: "Clerk", icon: "ShieldCheck", desc: "Authentication" },
                            { name: "Tailwind / ShadCN", icon: "Palette", desc: "UI Components" },
                            { name: "Vercel / Expo.dev", icon: "Cloud", desc: "Web & Mobile Deployment" }
                        ].map((s, i) => (
                            <div key={i} className="p-4 bg-muted/20 border border-border/50 rounded-xl flex flex-col gap-2 group hover:bg-muted/40 transition-colors">
                                <window.Icon name={s.icon} size={20} className="text-primary group-hover:scale-110 transition-transform" />
                                <div>
                                    <h4 className="text-sm font-black text-foreground leading-tight">{s.name}</h4>
                                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">{s.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl">
                        <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                            Selected for <span className="text-primary font-bold">Offline-First Architecture</span>, Real-time Sync, and Zero-Cost Deployment in LGU contexts.
                        </p>
                    </div>
                </div>
            </div>
        ),
        notes: "Our hardware requirements ensure stability across both field and office environments. The software stack was strategically chosen for its real-time capabilities and cost-effectiveness for government use."
    },
    {
        id: "forecasting-evaluation",
        title: "Inventory Demand Forecasting",
        content: (
            <div className="flex flex-col gap-6 pt-4 max-w-5xl mx-auto w-full">
                {/* Dataset Note */}
                <div data-aos="fade-down" className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                        <window.Icon name="FlaskConical" size={20} />
                    </div>
                    <div>
                        <span className="block text-[9px] font-black uppercase tracking-[0.3em] text-primary/70">Evaluation Dataset</span>
                        <p className="text-sm md:text-base font-semibold text-foreground leading-snug">20-record synthetic dataset modeled on barangay schedules.</p>
                    </div>
                </div>

                {/* Model Comparison Table */}
                <div data-aos="fade-up" data-aos-delay="100" className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-md">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.03]" />
                    <table className="relative w-full text-left border-collapse m-0">
                        <thead>
                            <tr className="border-b border-border bg-muted/50">
                                <th className="px-6 py-4 text-[10px] font-black tracking-widest text-muted-foreground uppercase">Model</th>
                                <th className="px-6 py-4 text-[10px] font-black tracking-widest text-muted-foreground uppercase text-right">MAE</th>
                                <th className="px-6 py-4 text-[10px] font-black tracking-widest text-muted-foreground uppercase text-right">RMSE</th>
                                <th className="px-6 py-4 text-[10px] font-black tracking-widest text-muted-foreground uppercase text-right">Compared with Baseline</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            <tr className="bg-primary/[0.06] hover:bg-primary/10 transition-colors">
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2.5">
                                        <window.Icon name="Trophy" size={18} className="text-primary shrink-0" />
                                        <span className="text-sm md:text-base font-black text-foreground">Seasonal Naive (Baseline)</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-sm md:text-base font-black text-primary text-right tabular-nums">0.343</td>
                                <td className="px-6 py-5 text-sm md:text-base font-black text-primary text-right tabular-nums">0.432</td>
                                <td className="px-6 py-5 text-right">
                                    <span className="inline-block text-[9px] font-black uppercase tracking-widest text-primary-foreground bg-primary rounded-full px-3 py-1 shadow-sm">Baseline</span>
                                </td>
                            </tr>
                            <tr className="hover:bg-muted/20 transition-colors">
                                <td className="px-6 py-5 text-sm md:text-base font-bold text-foreground">Exponential Smoothing</td>
                                <td className="px-6 py-5 text-sm md:text-base font-black text-foreground/80 text-right tabular-nums">0.362</td>
                                <td className="px-6 py-5 text-sm md:text-base font-black text-foreground/80 text-right tabular-nums">0.476</td>
                                <td className="px-6 py-5 text-right">
                                    <div className="flex flex-col gap-0.5 text-[11px] font-black text-amber-500 tabular-nums">
                                        <span>+5.5% MAE</span>
                                        <span>+10.2% RMSE</span>
                                    </div>
                                </td>
                            </tr>
                            <tr className="hover:bg-muted/20 transition-colors">
                                <td className="px-6 py-5 text-sm md:text-base font-bold text-foreground">Random Forest</td>
                                <td className="px-6 py-5 text-sm md:text-base font-black text-foreground/80 text-right tabular-nums">0.357</td>
                                <td className="px-6 py-5 text-sm md:text-base font-black text-foreground/80 text-right tabular-nums">0.514</td>
                                <td className="px-6 py-5 text-right">
                                    <div className="flex flex-col gap-0.5 text-[11px] font-black text-amber-500 tabular-nums">
                                        <span>+4.1% MAE</span>
                                        <span>+19.0% RMSE</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Key Insight */}
                <div data-aos="fade-up" data-aos-delay="200" className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-6 md:p-7 shadow-sm">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.04]" />
                    <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
                    <div className="relative z-10 flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/25 text-primary flex items-center justify-center shrink-0">
                            <window.Icon name="Lightbulb" size={22} />
                        </div>
                        <div>
                            <h4 className="text-[11px] md:text-xs font-black uppercase tracking-[0.25em] text-primary mb-2">Key Insight — Baseline Outperforms Complex Modeling</h4>
                            <p className="text-sm md:text-base text-foreground/80 font-medium leading-relaxed">
                                The Seasonal Naive baseline produced the lowest MAE and RMSE compared with Exponential Smoothing and Random Forest. Consequently, the baseline was retained for the prototype. True predictive validation requires ingestion of actual CVO historical data.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        ),
        notes: "Our inventory demand forecasting was evaluated using a 20-record synthetic dataset modeled on barangay schedules. The Seasonal Naive baseline produced an MAE of 0.343 and RMSE of 0.432. Exponential Smoothing came in at 0.362 MAE and 0.476 RMSE, which is 5.5% higher MAE and 10.2% higher RMSE than the baseline. Random Forest produced 0.357 MAE and 0.514 RMSE, which is 4.1% higher MAE and 19.0% higher RMSE than the baseline. Because the baseline had the lowest error, it was retained for the prototype. True predictive validation still requires actual CVO historical data."
    },
    {
        id: "results-evaluation",
        title: "Results and Evaluation",
        content: (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-4 max-w-6xl mx-auto w-full items-stretch">
                {/* Functional Testing */}
                <div data-aos="fade-right" className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-7 shadow-sm flex flex-col">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.04]" />
                    <div className="relative z-10 flex flex-col h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                                <window.Icon name="ClipboardCheck" size={22} />
                            </div>
                            <div>
                                <h3 className="text-lg md:text-xl font-black text-foreground tracking-tight uppercase leading-none">Functional Testing</h3>
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-primary/70">System Verification</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="rounded-xl border border-border bg-muted/20 p-4">
                                <span className="block text-[9px] font-black uppercase tracking-[0.25em] text-muted-foreground mb-1">Test Cases</span>
                                <span className="text-3xl md:text-4xl font-black text-foreground tracking-tighter leading-none">55</span>
                            </div>
                            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                                <span className="block text-[9px] font-black uppercase tracking-[0.25em] text-primary/70 mb-1">Pass Rate</span>
                                <span className="text-3xl md:text-4xl font-black text-primary tracking-tighter leading-none">100%</span>
                            </div>
                        </div>

                        <div className="mt-auto">
                            <span className="text-[9px] font-black uppercase tracking-[0.25em] text-muted-foreground">Areas Tested</span>
                            <div className="flex flex-wrap gap-2 mt-3">
                                {["Offline Sync", "Multi-Pet Registration", "Queue Management", "QR Identification", "Reports", "Access Control"].map((area, i) => (
                                    <span key={i} className="px-3 py-1.5 rounded-full border border-border bg-muted/30 text-[11px] font-bold text-foreground/80">{area}</span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Usability Evaluation */}
                <div data-aos="fade-left" className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-7 shadow-sm flex flex-col">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.04]" />
                    <div className="relative z-10 flex flex-col h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                                <window.Icon name="Gauge" size={22} />
                            </div>
                            <div>
                                <h3 className="text-lg md:text-xl font-black text-foreground tracking-tight uppercase leading-none">Usability Evaluation</h3>
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-primary/70">30 Respondents · Modified SUS</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                                <span className="block text-[9px] font-black uppercase tracking-[0.25em] text-primary/70 mb-1">Modified SUS</span>
                                <div className="flex items-end gap-1">
                                    <span className="text-3xl md:text-4xl font-black text-primary tracking-tighter leading-none">60.25</span>
                                    <span className="text-[11px] font-bold text-muted-foreground mb-0.5">/ 100</span>
                                </div>
                            </div>
                            <div className="rounded-xl border border-border bg-muted/20 p-4">
                                <span className="block text-[9px] font-black uppercase tracking-[0.25em] text-muted-foreground mb-1">Benchmark</span>
                                <div className="flex items-end gap-1">
                                    <span className="text-3xl md:text-4xl font-black text-muted-foreground tracking-tighter leading-none">68.00</span>
                                    <span className="text-[11px] font-bold text-muted-foreground mb-0.5">/ 100</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2.5 mt-auto">
                            <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 flex items-center justify-between gap-3">
                                <div>
                                    <span className="block text-[9px] font-black uppercase tracking-[0.25em] text-primary/70">Top Rating</span>
                                    <span className="text-sm font-bold text-foreground">Confidence</span>
                                </div>
                                <span className="text-xl font-black text-primary tabular-nums">4.53</span>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        ),
        notes: "Functional testing covered 55 test cases with a 100% pass rate across offline sync, multi-pet registration, queue management, QR identification, reports, and access control. Usability evaluation involved 30 respondents and a modified SUS score of 60.25 out of 100 against the 68.00 benchmark. The top rating was confidence at 4.53."
    },
    {
        id: "summary-findings",
        title: "Summary of Findings",
        content: (
            <div className="flex flex-col gap-4 pt-4 max-w-5xl mx-auto w-full">
                {[
                    { label: "System Development", icon: "Code2", text: "SyncVet successfully integrated mobile and web-based animal health records management." },
                    { label: "Functional Testing", icon: "ClipboardCheck", text: "All 55 functional test cases passed, giving a 100% pass rate." },
                    { label: "Evaluation", icon: "Gauge", text: "The modified SUS score was 60.25, while the predictive analytics evaluation showed that the seasonal-naive baseline performed better than Exponential Smoothing." }
                ].map((item, i) => (
                    <div key={i} data-aos="fade-up" data-aos-delay={`${i * 120}`} className="group relative overflow-hidden flex items-start gap-5 p-5 md:p-6 rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-md">
                        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.03]" />
                        <span className="pointer-events-none absolute -right-1 -top-8 text-[90px] font-black leading-none text-foreground/[0.04] select-none transition-colors duration-300 group-hover:text-primary/10">
                            {String(i + 1).padStart(2, "0")}
                        </span>
                        <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-sm transition-transform duration-300 group-hover:scale-105">
                            <window.Icon name={item.icon} size={24} />
                        </div>
                        <div className="relative z-10 flex-1 pt-0.5">
                            <div className="flex items-center gap-2.5 mb-1">
                                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-primary/60">Finding {String(i + 1).padStart(2, "0")}</span>
                                <div className="h-px flex-1 bg-border" />
                            </div>
                            <h4 className="text-lg md:text-xl font-black uppercase tracking-tight text-foreground leading-tight mb-1">{item.label}</h4>
                            <p className="text-sm md:text-base font-medium text-muted-foreground leading-relaxed">{item.text}</p>
                        </div>
                    </div>
                ))}
            </div>
        ),
        notes: "To summarize our findings: first, system development — SyncVet successfully integrated mobile and web-based animal health records management. Second, functional testing — all 55 functional test cases passed, giving a 100% pass rate. Third, evaluation — the modified SUS score was 60.25, while the predictive analytics evaluation showed that the seasonal-naive baseline performed better than Exponential Smoothing."
    },
    {
        id: "conclusion",
        title: "Conclusion",
        content: (
            <div className="max-w-5xl mx-auto w-full flex flex-col gap-4 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        "Centralized animal health records management was achieved.",
                        "Offline recording and sync effectively support field operations.",
                        "Multi-pet registration and QR IDs streamline record organization.",
                        "All tested features passed functional specifications."
                    ].map((point, i) => (
                        <div key={i} data-aos="fade-up" data-aos-delay={`${i * 100}`} className="group relative overflow-hidden flex items-start gap-4 p-5 md:p-6 rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-md">
                            <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.03]" />
                            <span className="pointer-events-none absolute -right-1 -top-7 text-[72px] font-black leading-none text-foreground/[0.04] select-none transition-colors duration-300 group-hover:text-primary/10">
                                {String(i + 1).padStart(2, "0")}
                            </span>
                            <div className="relative z-10 w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                                <window.Icon name="CheckCircle2" size={20} />
                            </div>
                            <div className="relative z-10">
                                <p className="text-sm md:text-base font-bold text-foreground leading-snug">{point}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div data-aos="fade-up" data-aos-delay="400" className="relative overflow-hidden flex items-start gap-4 p-5 md:p-6 rounded-2xl border border-border bg-card shadow-sm">
                    <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.03]" />
                    <span className="pointer-events-none absolute -right-1 -top-8 text-[90px] font-black leading-none text-foreground/[0.04] select-none">05</span>
                    <div className="relative z-10 w-12 h-12 rounded-xl bg-muted/50 border border-border text-muted-foreground flex items-center justify-center shrink-0">
                        <window.Icon name="Clock" size={22} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm md:text-base font-bold text-foreground leading-snug">Predictive validation with real CVO data are still required.</p>
                    </div>
                </div>
            </div>
        ),
        notes: "In conclusion, centralized animal health records management was achieved. Offline recording and sync effectively support field operations, while multi-pet registration and QR IDs streamline record organization. All tested features passed functional specifications. However, predictive validation with real CVO data are still required."
    },
    {
        id: "demo",
        title: "Demo App Video",
        content: (
            <div className="flex flex-col items-center justify-center min-h-[500px] w-full max-w-5xl mx-auto">
                <div data-aos="fade-up" className="mb-6 text-center">
                    <h3 className="text-3xl md:text-4xl font-black text-foreground mb-2 tracking-tight uppercase">SyncVet Demo</h3>
                    <p className="text-base md:text-lg text-muted-foreground font-medium">A quick walkthrough of the mobile and web application.</p>
                </div>

                <div data-aos="zoom-in" data-aos-delay="100" className="w-full rounded-2xl border border-border bg-card shadow-premium overflow-hidden">
                    <div className="px-5 py-3 border-b border-border bg-muted/20 flex items-center gap-2 text-primary">
                        <window.Icon name="PlayCircle" size={18} />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Demo App Video</span>
                    </div>
                    <div className="relative w-full bg-black" style={{ paddingTop: '56.25%' }}>
                        <video
                            src="src/assets/demo/syncvet%20demo%20app.mp4"
                            title="SyncVet Demo App Video"
                            className="absolute inset-0 w-full h-full"
                            controls
                            playsInline
                            preload="metadata"
                        />
                    </div>
                </div>
            </div>
        ),
        notes: "Here is a short demo video of the SyncVet application."
    },
    {
        id: "references",
        title: "References",
        content: (
            <div data-aos="zoom-in" className="flex flex-col max-w-6xl mx-auto w-full h-[65vh]">
                <div className="bg-card p-6 md:p-8 rounded-lg border border-border shadow-xl backdrop-blur-md flex-1 overflow-hidden flex flex-col">
                    <div className="flex items-center gap-4 mb-6 shrink-0 border-b border-border pb-4">
                        <window.Icon name="BookMarked" size={32} className="text-primary" />
                        <h3 className="text-2xl font-black text-foreground tracking-tight">Literature & Citations</h3>
                        <div className="ml-auto bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border border-primary/20">54 Sources</div>
                    </div>
                    <div className="overflow-y-auto custom-scrollbar pr-4 space-y-3 flex-1 pb-4">
                        {[
                            "Rabies Alliance. (2024). Philippines rabies status and data. https://rabiesalliance.org/country/philippines",
                            "Ngo‑Thi, T.‑A., et al. (2024). Advancing mHealth research in low‑resource settings. Annals of the New York Academy of Sciences, 1540(1), 123–138. https://doi.org/10.1111/nyas.1540.1.123",
                            "Holdt Sommers, J., et al. (2022). A systematic review of the Technology Acceptance Model in health information systems. Healthcare, 6(3), 100. https://doi.org/10.3390/healthcare6030100",
                            "World Health Organization. (2022). Rabies (Health topic page). https://www.who.int/health-topics/rabies",
                            "GARC (Global Alliance for Rabies Control). (n.d.). GARC App. https://dev.rabiesalliance.org/tools/surveillance-tools/garc-app",
                            "World Health Organization. (2024). Rabies. https://www.who.int/news-room/fact-sheets/detail/rabies",
                            "Ahmed, M. F., et al. (2018). A smartphone‑based application improves the accuracy of animal disease reporting. Frontiers in Veterinary Science, 5, 54. https://doi.org/10.3389/fvets.2018.00054",
                            "Castañeda, K. A., et al. (2024). A centralized mobile app for dog rabies vaccination reporting by city veterinary offices and private veterinarians. Journal of Computing and Science in Humanities, X(X), Y–Z. https://ojs.upmin.edu.ph/index.php/jcsh/article/view/70",
                            "Department of Agriculture – Regional Field Office 3. (n.d.). Philippine Animal Health Information System (Phil‑AHIS). DA‑RFO III. https://rfo3.da.gov.ph",
                            "Department of Health (DOH). (2026, March 7). DOH logs 17 rabies cases from January 4 to February 21, 2026. Manila Times / GMA Network.",
                            "Philippine News Agency (PNA). (2026, March 5). PH records 300-400 annual rabies deaths, 4M animal bite cases.",
                            "World Health Organization (WHO). (2024). Rabies fact sheet. Retrieved from https://www.who.int/news-room/fact-sheets/detail/rabies",
                            "Castañeda, K. A., Lim, J. A., & Tan, R. M. (2024). A centralized mobile app for dog rabies vaccination reporting by private and city veterinarians in Davao City. Journal of Computing and Science in Humanities, 5(2), 1-12. https://ojs.upmin.edu.ph/index.php/jcsh/article/view/70",
                            "Pawnec Philippines. (2025). eHealth Card: Beta launch ready to jab, scan & go in Metro Manila veterinary clinics. https://ph.pawnec.com/blogs/pet-digest/ehealth-card-beta-launch-ready-to-jab-scan-and-go-in-metro-manila-veterinary-clinics",
                            "Bureau of Animal Industry. (2026). RADSS-PhilAHIS: Online reporting system for monitoring animal health events. https://radss-philahis.bai.gov.ph",
                            "VetCloud Software. (2025). Vet Cloud Software: #1 veterinary clinic management in the Philippines. https://vetcloudsoftware.org",
                            "Vetport. (2020). How to choose the best software solution for your veterinary clinic. https://www.vetport.com/choose-best-software",
                            "Costa, J. P., et al. (2023). Modelling the predictors of mobile health (mHealth) adoption among healthcare professionals. International Journal of Environmental Research and Public Health, 20(11), 6215. https://doi.org/10.3390/ijerph20116215",
                            "Panayotov, P., et al. (2017). The Ilocos Norte Communities against Rabies Exposure Elimination Project in the Philippines: Epidemiological and economic aspects. Frontiers in Veterinary Science, 4, 54. https://doi.org/10.3389/fvets.2017.00054",
                            "Reyes, M. L., & Santos, J. P. (2025). Navigating veterinary practice in the digital age: Implementing a veterinary information management system. eJournals.ph, 12(4), 45-58. https://www.ejournals.ph/article.php?id=30198",
                            "Department of Agriculture - Bureau of Animal Industry. (n.d.). Philippine Animal Health Information System (PhilAHIS). https://rfo3.da.gov.ph",
                            "PCHRD-DOST. (2025). RabDash DC: Rabies data analytics dashboard. https://www.pchrd.dost.gov.ph/heartnovation/rabdash-dc-rabies-data-analytics-dashboard/",
                            "City Veterinary Office – Cagayan de Oro. (2026). High-density rabies vaccination program reports (Facebook official page updates, March 2026).",
                            "Benis, A., et al. (2021). One Digital Health: A unified framework for future health ecosystems. Journal of Medical Internet Research. https://doi.org/10.2196/22189",
                            "Benis, A., et al. (2023). One Digital Health intervention for monitoring human and animal health. JMIR Public Health and Surveillance.",
                            "Cabrera, G. R. (2024). A centralized mobile app for dog rabies vaccination reporting by private and city veterinarians in Davao City. Journal of Community Science and Health, University of the Philippines Mindanao.",
                            "Department of Health (DOH). (2026, March 7). DOH logs 17 rabies cases in first two months of 2026. Manila Standard. https://manilastandard.net/news/public-health/314712676/doh-logs-17-rabies-cases-in-first-two-months-of-2026.html",
                            "Department of Health (DOH). (2026). Rabies update: 65% drop in early cases. GMA Network / Manila Times.",
                            "Gibson, A. D., et al. (2018). One million dog vaccinations recorded on mHealth innovation used to direct teams in numerous rabies control campaigns. PLOS ONE, 13(7), e0200942. https://doi.org/10.1371/journal.pone.0200942",
                            "Manila Times. (2026, March 8). Philippines rabies cases down 65% as DOH urges pet vaccination. https://www.manilatimes.net/2026/03/08/news/national/philippines-rabies-cases-down-65-as-doh-urges-pet-vaccination/2295362",
                            "Monroe, B., et al. (2021). Every dog has its data: Evaluation of a technology-aided rabies vaccination campaign. PLOS Neglected Tropical Diseases. https://pmc.ncbi.nlm.nih.gov/articles/PMC8591122/",
                            "Outbreak News Today. (2026, March). Philippines report decrease in rabies in early 2026. https://outbreaknewstoday.substack.com/p/philippines-report-decrease-in-rabies",
                            "Philippine News Agency (PNA). (2026, March 5). PH records 300-400 annual rabies deaths, 4M animal bite cases. https://www.pna.gov.ph/articles/1270326",
                            "Philippine News Agency (PNA). (2025, March 3). CDO launches high-density rabies vaccination drive. https://www.pna.gov.ph/articles/1245254",
                            "Subrata, I. M., et al. (2022). Designing a rabies control mobile application for a community-based rabies surveillance system during COVID-19 in Bali. Veterinary World, 15(5), 1234–1245. https://doi.org/10.14202/vetworld.2022.1234-1245",
                            "World Health Organization (WHO). (2024). Rabies fact sheet. https://www.who.int/news-room/fact-sheets/detail/rabies",
                            "World Health Organization (WHO). (2025). Rabies in the South-East Asia Region.",
                            "City Veterinary Office – Cagayan de Oro. (2026). High-density rabies vaccination program and walk-in services [Official Facebook updates, March 2026].",
                            "City Veterinary Office – Cagayan de Oro. (n.d.). Frontline services: Rabies vaccination and stray animal management. City Government of Cagayan de Oro. https://www.cagayandeoro.gov.ph/index.php/news/the-city-hall/the-departments-and-offices/27-city-veterinary-office.html",
                            "Department of Agriculture – Regional Field Office 10 (DA RFO-10). (2026). Responsible pet ownership key to rabies eradication. https://cagayandeoro.da.gov.ph/?p=75351",
                            "Reissig, L., et al. (2022). Why farmers perceive the use of e-government services as burdensome. Government Information Quarterly.",
                            "World Organisation for Animal Health (WOAH). (2021). Digital technologies and implications for Veterinary Services.",
                            "Philippine Information Agency (PIA). (2025, September 24). DOH urges continued caution against rabies despite decline in cases.",
                            "ABS-CBN News. (2025, June 2). DOH: Rabies cases in 2025 down 32 percent from last year.",
                            "Inquirer.net. (2025, August 16). DOH logs 211 rabies cases from January to August 2025.",
                            "Reuters. (2017). Vets in Philippines turn to technology to track and tackle rabies.",
                            "Mission Rabies. (n.d.). WVS Data Collection App for rabies vaccination tracking. https://rabiestaskforce.com/toolkit/wvs-data-collection-app",
                            "PCHRD-DOST. (n.d.). RabDash DC: Rabies Data Analytics Dashboard. https://www.pchrd.dost.gov.ph/heartnovation/rabdash-dc-rabies-data-analytics-dashboard/",
                            "GALVmed. (2025). Digital inclusion: Increasing access to animal health digital technologies by women.",
                            "ICAR-NIVEDI. (2025). National e-Governance Award for livestock disease forecasting platform.",
                            "Xu, X., et al. (2025). Enhancing rural veterinary governance: Coupling digital technology with public awareness. Frontiers in Veterinary Science.",
                            "HealthforAnimals. (n.d.). Digital revolution in animal health.",
                            "World Bank. (2025). Unlocking digital citizen-centric service delivery.",
                            "National Awards for e-Governance. (2024). Citations for citizen-centric and e-governance projects in animal health.",
                            "Cabrera, G. R., et al. (2024). RabDash mobile application for centralized rabies data collection in Davao City."
                        ].filter((v, i, a) => a.indexOf(v) === i).map((ref, i) => {
                            const urlRegex = /(https?:\/\/[^\s]+)/g;
                            const parts = ref.split(urlRegex);
                            return (
                                <div key={i} className="text-muted-foreground text-sm p-3 bg-muted/50 rounded-md border border-border/50 hover:bg-muted/80 transition-colors flex gap-3 shadow-sm">
                                    <span className="text-secondary-foreground/60 font-black shrink-0 select-none w-6 text-right">[{i + 1}]</span>
                                    <span className="leading-snug break-words">
                                        {parts.map((part, idx) =>
                                            urlRegex.test(part) ?
                                                <a key={idx} href={part} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">{part}</a>
                                                : part
                                        )}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        ),
        notes: "Here are the primary references and related literature that informed our research and methodology."
    },
    {
        id: "qa",
        title: "Q&A",
        content: (
            <div className="flex flex-col items-center justify-center min-h-[500px] text-center w-full">
                <div data-aos="zoom-in" className="w-40 h-40 bg-primary/5 border border-primary/10 rounded-full flex items-center justify-center mb-10 relative">
                    <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping opacity-20 duration-[3000ms]"></div>
                    <window.Icon name="HeartHandshake" size={64} className="text-primary" />
                </div>
                <h2 data-aos="fade-up" data-aos-delay="100" className="text-5xl md:text-6xl font-black text-foreground mb-4 tracking-tight uppercase">Ready for Questions</h2>
                <p data-aos="fade-up" data-aos-delay="200" className="text-xl md:text-2xl text-muted-foreground max-w-xl font-medium tracking-tight">Thank you for your valuable time and attention.</p>
                <div data-aos="fade-up" data-aos-delay="300" className="mt-10 flex flex-col items-center gap-3">
                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">Presented by</span>
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
                        {["Calo", "Dime", "Gaccion", "Labial", "Salem"].map((name, i) => (
                            <React.Fragment key={name}>
                                {i > 0 && <span className="text-primary/40">•</span>}
                                <span className="text-sm md:text-base font-black uppercase tracking-[0.18em] text-foreground/80">{name}</span>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>
        ),
        notes: "We look forward to your valuable feedback. Thank you!"
    }
];
