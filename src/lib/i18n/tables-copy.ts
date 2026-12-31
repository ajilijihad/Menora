import type { TableMessageCode } from "@/lib/tables/schema";

export type TablesCopy = {
  title: string;
  preview: string;
  saveLayout: string;
  saving: string;
  saved: string;
  unsaved: string;
  addTableTab: string;
  editDesignTab: string;
  tableNumber: string;
  seats: string;
  shape: string;
  shapeRound: string;
  shapeSquare: string;
  shapeRectangle: string;
  addTable: string;
  editTable: string;
  updateTable: string;
  deleteTable: string;
  deactivate: string;
  activate: string;
  enableTableReservation: string;
  disableTableReservation: string;
  reservationOff: string;
  tablesList: string;
  seatsLabel: string;
  emptyTitle: string;
  emptyBody: string;
  layoutElements: string;
  elementGroupStructure: string;
  elementGroupFloors: string;
  elementGroupLights: string;
  elementGroupDecor: string;
  elementArea: string;
  elementWall: string;
  elementPlant: string;
  elementDivider: string;
  elementEntrance: string;
  elementCounter: string;
  elementText: string;
  elementTextContent: string;
  elementTextPlaceholder: string;
  elementFloorWood: string;
  elementFloorTile: string;
  elementFloorCarpet: string;
  elementFloorMarble: string;
  elementLightPendant: string;
  elementLightWall: string;
  elementLightSpot: string;
  elementLightStrip: string;
  move: string;
  duplicate: string;
  copy: string;
  paste: string;
  selectAll: string;
  group: string;
  ungroup: string;
  delete: string;
  undo: string;
  redo: string;
  grid: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  fullscreen: string;
  exitFullscreen: string;
  width: string;
  height: string;
  rotation: string;
  rotateLeft: string;
  rotateRight: string;
  resize: string;
  transform: string;
  available: string;
  occupied: string;
  reserved: string;
  selectTable: string;
  noActiveTables: string;
  confirmDelete: string;
  confirmDeleteSelected: string;
  areasLabel: string;
  addArea: string;
  renameArea: string;
  deleteArea: string;
  areaNamePlaceholder: string;
  defaultAreaName: string;
  deleteAreaTitle: string;
  deleteAreaDescription: string;
  deleteAreaTypeHint: string;
  deleteAreaTypePlaceholder: string;
  deleteAreaNameMismatch: string;
  deleteAreaConfirm: string;
  cancel: string;
  messages: Record<TableMessageCode, string>;
};

export const tablesCopyEn: TablesCopy = {
  title: "Tables Layout",
  preview: "Preview",
  saveLayout: "Save Layout",
  saving: "Saving…",
  saved: "Layout saved",
  unsaved: "Unsaved changes",
  addTableTab: "+ Add Table",
  editDesignTab: "Edit Design",
  tableNumber: "Table Number",
  seats: "Seats",
  shape: "Table Shape",
  shapeRound: "Round",
  shapeSquare: "Square",
  shapeRectangle: "Rectangle",
  addTable: "+ Add Table",
  editTable: "Edit Table",
  updateTable: "Update Table",
  deleteTable: "Delete",
  deactivate: "Deactivate",
  activate: "Activate",
  enableTableReservation: "Enable booking",
  disableTableReservation: "Disable booking",
  reservationOff: "Not bookable",
  tablesList: "Tables ({count})",
  seatsLabel: "{count} Seats",
  emptyTitle: "No tables yet",
  emptyBody: "Add your first table and arrange it on the floor plan.",
  layoutElements: "Layout Elements",
  elementGroupStructure: "Structure",
  elementGroupFloors: "Flooring",
  elementGroupLights: "Lighting",
  elementGroupDecor: "Decor",
  elementArea: "Area",
  elementWall: "Wall",
  elementPlant: "Plant",
  elementDivider: "Divider",
  elementEntrance: "Entrance",
  elementCounter: "Counter",
  elementText: "Text",
  elementTextContent: "Text content",
  elementTextPlaceholder: "Type label…",
  elementFloorWood: "Wood floor",
  elementFloorTile: "Tile floor",
  elementFloorCarpet: "Carpet",
  elementFloorMarble: "Marble",
  elementLightPendant: "Pendant light",
  elementLightWall: "Wall light",
  elementLightSpot: "Spot light",
  elementLightStrip: "Light strip",
  move: "Move",
  duplicate: "Duplicate",
  copy: "Copy",
  paste: "Paste",
  selectAll: "Select all",
  group: "Group",
  ungroup: "Ungroup",
  delete: "Delete",
  undo: "Undo",
  redo: "Redo",
  grid: "Grid",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  zoomReset: "Reset zoom",
  fullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
  width: "Width",
  height: "Height",
  rotation: "Rotation",
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  resize: "Resize",
  transform: "Size & rotation",
  available: "Available",
  occupied: "Occupied",
  reserved: "Reserved",
  selectTable: "Select table",
  noActiveTables: "No active tables configured. Add tables in Tables Layout first.",
  confirmDelete: "Delete this table? Orders keep their historical table label.",
  confirmDeleteSelected: "Delete the selected items?",
  areasLabel: "Areas",
  addArea: "Add area",
  renameArea: "Rename area",
  deleteArea: "Delete area",
  areaNamePlaceholder: "e.g. Outdoor, Floor 2",
  defaultAreaName: "Main",
  deleteAreaTitle: "Delete area",
  deleteAreaDescription:
    "This permanently removes “{name}” and every table and décor in it. Type the area name to confirm.",
  deleteAreaTypeHint: "Type {name} to confirm",
  deleteAreaTypePlaceholder: "Area name",
  deleteAreaNameMismatch: "Area name does not match.",
  deleteAreaConfirm: "Delete area",
  cancel: "Cancel",
  messages: {
    saved: "Saved.",
    save_failed: "Could not save. Try again.",
    not_found: "Not found.",
    forbidden: "You do not have access.",
    plan_limit: "This plan has reached its table limit.",
    label_invalid: "Enter a valid table number (letters/numbers, max 20).",
    label_taken: "That table number already exists in this area.",
    seats_invalid: "Seats must be between 1 and 50.",
    shape_invalid: "Choose a valid table shape.",
    layout_invalid: "Layout data is invalid.",
    table_in_use: "This table has active orders or reservations. Deactivate or cancel them instead of deleting.",
    area_name_invalid: "Enter a valid area name (1–40 characters).",
    area_name_taken: "That area name already exists.",
    area_in_use: "This area still has tables with active orders or reservations.",
    last_area: "Keep at least one area.",
  },
};

export const tablesCopyAr: TablesCopy = {
  title: "تخطيط الطاولات",
  preview: "معاينة",
  saveLayout: "حفظ التخطيط",
  saving: "جارٍ الحفظ…",
  saved: "تم حفظ التخطيط",
  unsaved: "تغييرات غير محفوظة",
  addTableTab: "+ إضافة طاولة",
  editDesignTab: "تعديل التصميم",
  tableNumber: "رقم الطاولة",
  seats: "المقاعد",
  shape: "شكل الطاولة",
  shapeRound: "دائرية",
  shapeSquare: "مربعة",
  shapeRectangle: "مستطيلة",
  addTable: "+ إضافة طاولة",
  editTable: "تعديل الطاولة",
  updateTable: "تحديث الطاولة",
  deleteTable: "حذف",
  deactivate: "إيقاف",
  activate: "تفعيل",
  enableTableReservation: "تفعيل الحجز",
  disableTableReservation: "إيقاف الحجز",
  reservationOff: "غير قابلة للحجز",
  tablesList: "الطاولات ({count})",
  seatsLabel: "{count} مقاعد",
  emptyTitle: "لا توجد طاولات بعد",
  emptyBody: "أضف أول طاولة ورتّبها على المخطط.",
  layoutElements: "عناصر التخطيط",
  elementGroupStructure: "هيكل",
  elementGroupFloors: "أرضيات",
  elementGroupLights: "إنارة",
  elementGroupDecor: "ديكور",
  elementArea: "منطقة",
  elementWall: "جدار",
  elementPlant: "نبات",
  elementDivider: "فاصل",
  elementEntrance: "مدخل",
  elementCounter: "كاونتر",
  elementText: "نص",
  elementTextContent: "محتوى النص",
  elementTextPlaceholder: "اكتب النص…",
  elementFloorWood: "أرضية خشب",
  elementFloorTile: "أرضية بلاط",
  elementFloorCarpet: "سجاد",
  elementFloorMarble: "رخام",
  elementLightPendant: "إضاءة معلقة",
  elementLightWall: "إضاءة جدارية",
  elementLightSpot: "سبوت لايت",
  elementLightStrip: "شريط إضاءة",
  move: "تحريك",
  duplicate: "تكرار",
  copy: "نسخ",
  paste: "لصق",
  selectAll: "تحديد الكل",
  group: "تجميع",
  ungroup: "فك التجميع",
  delete: "حذف",
  undo: "تراجع",
  redo: "إعادة",
  grid: "شبكة",
  zoomIn: "تكبير",
  zoomOut: "تصغير",
  zoomReset: "إعادة الزوم",
  fullscreen: "ملء الشاشة",
  exitFullscreen: "إنهاء ملء الشاشة",
  width: "العرض",
  height: "الارتفاع",
  rotation: "الدوران",
  rotateLeft: "تدوير لليسار",
  rotateRight: "تدوير لليمين",
  resize: "تغيير الحجم",
  transform: "الحجم والدوران",
  available: "متاحة",
  occupied: "مشغولة",
  reserved: "محجوزة",
  selectTable: "اختر الطاولة",
  noActiveTables: "لا توجد طاولات مفعّلة. أضف طاولات من تخطيط الطاولات أولاً.",
  confirmDelete: "حذف هذه الطاولة؟ تحتفظ الطلبات القديمة برقم الطاولة.",
  confirmDeleteSelected: "حذف العناصر المحددة؟",
  areasLabel: "المناطق",
  addArea: "إضافة منطقة",
  renameArea: "إعادة تسمية المنطقة",
  deleteArea: "حذف المنطقة",
  areaNamePlaceholder: "مثال: خارجي، الدور الثاني",
  defaultAreaName: "الرئيسي",
  deleteAreaTitle: "حذف المنطقة",
  deleteAreaDescription:
    "سيُحذف «{name}» نهائياً مع كل الطاولات والعناصر فيها. اكتب اسم المنطقة للتأكيد.",
  deleteAreaTypeHint: "اكتب {name} للتأكيد",
  deleteAreaTypePlaceholder: "اسم المنطقة",
  deleteAreaNameMismatch: "اسم المنطقة غير مطابق.",
  deleteAreaConfirm: "حذف المنطقة",
  cancel: "إلغاء",
  messages: {
    saved: "تم الحفظ.",
    save_failed: "تعذر الحفظ. حاول مرة أخرى.",
    not_found: "غير موجود.",
    forbidden: "ليس لديك صلاحية.",
    plan_limit: "وصلت هذه الخطة إلى حد الطاولات.",
    label_invalid: "أدخل رقم طاولة صالح (حروف/أرقام، حتى 20).",
    label_taken: "رقم الطاولة مستخدم مسبقاً في هذه المنطقة.",
    seats_invalid: "المقاعد يجب أن تكون بين 1 و 50.",
    shape_invalid: "اختر شكلاً صالحاً للطاولة.",
    layout_invalid: "بيانات التخطيط غير صالحة.",
    table_in_use: "هذه الطاولة لديها طلبات أو حجوزات نشطة. أوقفها أو ألغِ الحجوزات بدل الحذف.",
    area_name_invalid: "أدخل اسم منطقة صالح (1–40 حرفاً).",
    area_name_taken: "اسم المنطقة مستخدم مسبقاً.",
    area_in_use: "هذه المنطقة فيها طاولات لديها طلبات أو حجوزات نشطة.",
    last_area: "يجب الإبقاء على منطقة واحدة على الأقل.",
  },
};

export const tablesCopyFr: TablesCopy = {
  title: "Plan des tables",
  preview: "Aperçu",
  saveLayout: "Enregistrer le plan",
  saving: "Enregistrement…",
  saved: "Plan enregistré",
  unsaved: "Modifications non enregistrées",
  addTableTab: "+ Ajouter une table",
  editDesignTab: "Modifier le design",
  tableNumber: "Numéro de table",
  seats: "Places",
  shape: "Forme de la table",
  shapeRound: "Ronde",
  shapeSquare: "Carrée",
  shapeRectangle: "Rectangulaire",
  addTable: "+ Ajouter une table",
  editTable: "Modifier la table",
  updateTable: "Mettre à jour la table",
  deleteTable: "Supprimer",
  deactivate: "Désactiver",
  activate: "Activer",
  enableTableReservation: "Activer la réservation",
  disableTableReservation: "Désactiver la réservation",
  reservationOff: "Non réservable",
  tablesList: "Tables ({count})",
  seatsLabel: "{count} places",
  emptyTitle: "Aucune table pour le moment",
  emptyBody: "Ajoutez votre première table et placez-la sur le plan de salle.",
  layoutElements: "Éléments du plan",
  elementGroupStructure: "Structure",
  elementGroupFloors: "Revêtements",
  elementGroupLights: "Éclairage",
  elementGroupDecor: "Décor",
  elementArea: "Zone",
  elementWall: "Mur",
  elementPlant: "Plante",
  elementDivider: "Cloison",
  elementEntrance: "Entrée",
  elementCounter: "Comptoir",
  elementText: "Texte",
  elementTextContent: "Contenu du texte",
  elementTextPlaceholder: "Saisir un libellé…",
  elementFloorWood: "Parquet",
  elementFloorTile: "Carrelage",
  elementFloorCarpet: "Moquette",
  elementFloorMarble: "Marbre",
  elementLightPendant: "Suspension",
  elementLightWall: "Applique",
  elementLightSpot: "Spot",
  elementLightStrip: "Bandeau lumineux",
  move: "Déplacer",
  duplicate: "Dupliquer",
  copy: "Copier",
  paste: "Coller",
  selectAll: "Tout sélectionner",
  group: "Grouper",
  ungroup: "Dégrouper",
  delete: "Supprimer",
  undo: "Annuler",
  redo: "Rétablir",
  grid: "Grille",
  zoomIn: "Zoom avant",
  zoomOut: "Zoom arrière",
  zoomReset: "Réinitialiser le zoom",
  fullscreen: "Plein écran",
  exitFullscreen: "Quitter le plein écran",
  width: "Largeur",
  height: "Hauteur",
  rotation: "Rotation",
  rotateLeft: "Pivoter à gauche",
  rotateRight: "Pivoter à droite",
  resize: "Redimensionner",
  transform: "Taille et rotation",
  available: "Disponible",
  occupied: "Occupée",
  reserved: "Réservée",
  selectTable: "Sélectionner une table",
  noActiveTables: "Aucune table active n’est configurée. Ajoutez d’abord des tables dans le plan des tables.",
  confirmDelete: "Supprimer cette table ? Les commandes conservent leur libellé de table historique.",
  confirmDeleteSelected: "Supprimer les éléments sélectionnés ?",
  areasLabel: "Zones",
  addArea: "Ajouter une zone",
  renameArea: "Renommer la zone",
  deleteArea: "Supprimer la zone",
  areaNamePlaceholder: "ex. Terrasse, Étage 2",
  defaultAreaName: "Principale",
  deleteAreaTitle: "Supprimer la zone",
  deleteAreaDescription:
    "Cette action supprime définitivement « {name} » ainsi que toutes les tables et tous les éléments de décor qu’elle contient. Saisissez le nom de la zone pour confirmer.",
  deleteAreaTypeHint: "Saisissez {name} pour confirmer",
  deleteAreaTypePlaceholder: "Nom de la zone",
  deleteAreaNameMismatch: "Le nom de la zone ne correspond pas.",
  deleteAreaConfirm: "Supprimer la zone",
  cancel: "Annuler",
  messages: {
    saved: "Enregistré.",
    save_failed: "Impossible d’enregistrer. Réessayez.",
    not_found: "Introuvable.",
    forbidden: "Vous n’avez pas accès.",
    plan_limit: "Cette offre a atteint sa limite de tables.",
    label_invalid: "Saisissez un numéro de table valide (lettres/chiffres, 20 maximum).",
    label_taken: "Ce numéro de table existe déjà dans cette zone.",
    seats_invalid: "Le nombre de places doit être compris entre 1 et 50.",
    shape_invalid: "Choisissez une forme de table valide.",
    layout_invalid: "Les données du plan sont invalides.",
    table_in_use: "Cette table a des commandes ou des réservations actives. Désactivez-les ou annulez-les au lieu de supprimer.",
    area_name_invalid: "Saisissez un nom de zone valide (1–40 caractères).",
    area_name_taken: "Ce nom de zone existe déjà.",
    area_in_use: "Cette zone contient encore des tables avec des commandes ou des réservations actives.",
    last_area: "Conservez au moins une zone.",
  },
};
