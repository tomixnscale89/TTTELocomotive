include "gs.gs"
include "tttehelpers.gs"
include "tttemenu.gs"
include "eyescriptmenu.gs"
include "joystickmenu.gs"
include "lampmenu.gs"
include "liverymenu.gs"
include "facemenu.gs"
include "locomenu.gs"
include "smokemenu.gs"
include "submeshmenu.gs"
include "soundmenu.gs"
include "loadsmenu.gs"
include "attachmentsmenu.gs"
include "socialmenu.gs"
include "facechartmenu.gs"
include "creditsmenu.gs"
include "tttelib.gs"
include "vehicle.gs"
include "stringtable.gs"
include "colors.gs"
include "lightstyle.gs"
include "easteregg.gs"

// yuck
include "tttelocomotive.gs"
include "tttewagon.gs"

class MaterialOverride
{
  public Asset asset;
  public int baseTextureIndex;
  public int numTextures;
};


class TTTEBase isclass TTTEHelpers
{
  public Vehicle self;

  tttelib TTTELocoLibrary;
  TTTEOnline onlineLibrary;

  Asset ScriptAsset = null;
  public StringTable strTable = null; // This asset's string table, saved for convenient fast access

  //Config data
  public Soup myConfig;
  public string ScriptCredits;
  public Soup ExtensionsContainer;
  public Soup FacesContainer;
  public Soup LiveryContainer;
  public Soup LiveryTextureOptions;
  public Soup BogeyLiveryTextureOptions;
  public Soup SmokeboxContainer;
  public Soup BuffersContainer;
  public Soup ExtraLampsContainer;
  public Soup FaceChartContainer;
  public Soup SubmeshContainer;
  public Soup SoundContainer;
  public bool[] ExtraLampVisibility;
  public Asset[] ExtraLampAssets;
  public string[] MeshAttachments;
  
  Asset coupler_idle, coupler_coupled; // legacy couplers

  public int lightStyle = -1;
  public float headlightIntensity = 1.0;
  public float headlightR = 1.0;
  public float headlightG = 1.0;
  public float headlightB = 1.0;
  public float headlightScale = 1.0;

  public bool useLockTarget = false;
  public bool selectingTarget = false;
  public MapObject eyeLockTarget;

  //Supported features
  int SupportedFeatureset = 0;
  int SupportedHeadcode = 0;

  define int FEATURE_EYES         = 1;
  define int FEATURE_LAMPS        = 1 << 1;
  define int FEATURE_LIVERIES     = 1 << 2;
  define int FEATURE_FACES        = 1 << 3;
  define int FEATURE_SMOKE        = 1 << 4;
  define int FEATURE_BUFFERS      = 1 << 5;
  define int FEATURE_FACECHART    = 1 << 6;
  define int FEATURE_SUBMESHES    = 1 << 7;
  define int FEATURE_SOUNDS       = 1 << 8;
  define int FEATURE_LOADS        = 1 << 9;
  define int FEATURE_ATTACHMENTS  = 1 << 10;

  public define int CAR_DERAILED = -1;
  public define int CAR_CENTER   =  0;
  public define int CAR_FRONT    =  1;
  public define int CAR_BACK     =  2;
  public define int CAR_SINGLE   =  3; // CAR_FRONT + CAR_BACK == CAR_SINGLE. Yes, this is intentional.

  public Browser popup;
  public define int POPUP_WIDTH = 300;
  public define int POPUP_HEIGHT = 300;
  public define int BROWSER_TRAIN_MARGIN = 15;
  public define int SURVEYOR_MENU_OFFSET = 250;

  public define int BROWSER_WIDTH = 48;
  Browser browser;
  
  public CustomScriptMenu CurrentMenu = null;

  CustomScriptMenu EyescriptMenu  = null;
  CustomScriptMenu JoystickMenu   = null;
  CustomScriptMenu LampMenu       = null;
  CustomScriptMenu LiveryMenu     = null;
  CustomScriptMenu FaceMenu       = null;
  CustomScriptMenu LocoMenu       = null;
  CustomScriptMenu SmokeMenu      = null;
  CustomScriptMenu SubmeshMenu    = null;
  CustomScriptMenu SoundMenu      = null;
  CustomScriptMenu FaceChartMenu  = null;
  CustomScriptMenu LoadsMenu      = null;
  CustomScriptMenu AttachmentsMenu = null;
  CustomScriptMenu SocialMenu     = null;
  CustomScriptMenu CreditsMenu    = null;

  // Special reference to our attach parent if we're an FXAttachment.
  public TTTEBase AttachParent = null;

  //Eye stuff
	//These variables keep track of the rotation of the eyes, and will be dynamically updated incrementally. Rotations are defined relative to 0, with 0 being the absolute center of each axis.
	public float eyeX = 0.0; //Left-Right Eye Rotation
	public float eyeY = 0.0; // Eye Roll
	public float eyeZ = 0.0; // Up-Down Eye Rotation
  
  public float leftEyeLaziness = 0.0;
  public float rightEyeLaziness = 0.0;

  //whether to translate the eyes instead of rotating them
  public bool eyeTranslateX = false;
  public bool eyeTranslateY = false;
  public float eyeTranslateXScale = 1.0;
  public float eyeTranslateYScale = 1.0;

  //Headcode stuff
  public Asset headlight_asset;      // headlight asset used by the loco
  public int m_headCode = 0;   // Stores the current state of the headcode lamps
  
  bool m_bUsesForwardPlusHeadlights = false;
  public bool UsesForwardPlusHeadlights() { return m_bUsesForwardPlusHeadlights; }

  //Livery stuff
  Asset textureSet; // Texture asset we will use to grab the textures

  public bool m_bOverridesAffectAlbedo = true;
  public bool m_bOverridesAffectParameters = true;
  Asset m_materialsPalette;
  public Asset GetMaterialsPalette() { return m_materialsPalette; }
  MaterialOverride[] m_materialOverrides;

  int m_materialPaletteSize;
  public int GetMaterialPaletteSize() { return m_materialPaletteSize; }

  public int skinSelection; // Integer used to store the current skin of the asset. This will default to zero, unless forced in Init().
  int m_copySkin; // May not be needed..
  int m_copySkinBogey;
  Asset[] InstalledDLSLiveries;
  Asset[] DLSLiveries;

  //Face stuff
  public int faceSelection;
  public int DLSfaceSelection;
  public Asset[] InstalledDLSFaces;
  public Asset[] DLSFaces;

  //Loco stuff
  public bool b_CoupleLockEnabled = false;

  //Smoke stuff
  public Soup SmokeEdits;
  public int BoundWheesh = -1;

  //Social stuff
  public string assignedFriend;

  int eyeQueueFrame = 0;
  EyeFrame[] eyeQueue;

  public define int HEADCODE_BL = 1;
  public define int HEADCODE_BC = 2;
  public define int HEADCODE_BR = 4;
  public define int HEADCODE_TC = 8;

  public define int HEADCODE_NONE = 0;
  public define int HEADCODE_ALL_LAMPS = HEADCODE_BL | HEADCODE_BC | HEADCODE_BR | HEADCODE_TC;
  public define int HEADCODE_TAIL_LIGHTS = HEADCODE_BL | HEADCODE_BR;
  public define int HEADCODE_BRANCH = HEADCODE_BL;
  public define int HEADCODE_EXPRESS = HEADCODE_BL | HEADCODE_BR;
  public define int HEADCODE_EXPRESS_FREIGHT = HEADCODE_TC | HEADCODE_BR;
  public define int HEADCODE_EXPRESS_FREIGHT_2 = HEADCODE_BC | HEADCODE_BL;
  public define int HEADCODE_EXPRESS_FREIGHT_3 = HEADCODE_TC | HEADCODE_BL;
  public define int HEADCODE_GOODS = HEADCODE_BC | HEADCODE_BR;
  public define int HEADCODE_LIGHT = HEADCODE_TC;
  public define int HEADCODE_THROUGH_FREIGHT = HEADCODE_TC | HEADCODE_BC;
  public define int HEADCODE_TVS = HEADCODE_BR;

  //public define int BROWSER_NONE         = -1;
  // public define int BROWSER_EYEMENU      = 1;
  // public define int BROWSER_JOYSTICKMENU = 2;
  // public define int BROWSER_LAMPMENU     = 3;
  // public define int BROWSER_LIVERYMENU   = 4;
  // public define int BROWSER_FACEMENU     = 5;
  // public define int BROWSER_LOCOMENU     = 6;
  // public define int BROWSER_SMOKEMENU    = 7;
  // public define int BROWSER_SOCIALMENU   = 8;
  // public define int BROWSER_CUSTOMMENU_0 = 9;

  CustomScriptMenu[] customMenus;

  //Functions
  public Soup GetTTTELocomotiveSettings();
  public TTTEOnline GetOnlineLibrary();
  int GetTTTETrainIndex();
  int GetTTTETrainSize();

  public CustomScriptMenu[] GetCustomMenus();

  // Easter egg
  TetrisGame easterEgg;

  public thread void StartEasterEgg()
  {
    OnlineGroup leaderboard = null;
    if (GetOnlineLibrary())
    {
      leaderboard = GetOnlineLibrary().GetEasterEggGroup();
    }

    if (!easterEgg)
    {
      easterEgg = new TetrisGame();
    }

    easterEgg.StartGame(TTTELocoLibrary, self, leaderboard);
  }

  // ============================================================================
  // Name: HeadcodeDescription()
  // Desc: Returns the description (aka name) of the headcode selected.
  // We use this instead of placing it inside the traincar config to save extra
  // Data the user has to put in their own creations. Plus, this will never change
  // so there is no reason for the user to specify what headcodes to use.
  // ============================================================================

  string HeadcodeDescription(int headcode)
  {
    string temp = "xxx"; // Create a temporary scratch string to use

    if (FlagTest(headcode, HEADCODE_NONE)) temp = strTable.GetString("headcode_none");
    if (FlagTest(headcode, HEADCODE_ALL_LAMPS)) temp = strTable.GetString("headcode_all");
    if (FlagTest(headcode, HEADCODE_TAIL_LIGHTS)) temp = strTable.GetString("headcode_tail");
    if (FlagTest(headcode, HEADCODE_BRANCH)) temp = strTable.GetString("headcode_branch");
    if (FlagTest(headcode, HEADCODE_EXPRESS)) temp = strTable.GetString("headcode_express");
    if (FlagTest(headcode, HEADCODE_EXPRESS_FREIGHT)) temp = strTable.GetString("headcode_express_f1");
    if (FlagTest(headcode, HEADCODE_EXPRESS_FREIGHT_2)) temp = strTable.GetString("headcode_express_f2");
    if (FlagTest(headcode, HEADCODE_EXPRESS_FREIGHT_3)) temp = strTable.GetString("headcode_express_f3");
    if (FlagTest(headcode, HEADCODE_GOODS)) temp = strTable.GetString("headcode_goods");
    if (FlagTest(headcode, HEADCODE_LIGHT)) temp = strTable.GetString("headcode_light");
    if (FlagTest(headcode, HEADCODE_THROUGH_FREIGHT)) temp = strTable.GetString("headcode_thru_freight");
    if (FlagTest(headcode, HEADCODE_TVS)) temp = strTable.GetString("headcode_tvs");
    return temp;
  }

  // ============================================================================
  // Name: GetHeadcodeFlags()
  // Desc: Converts a headcode number to a series of flags.
  // ============================================================================

  int GetHeadcodeFlags(int headcode_number)
  {
    int returnFlags = 0;
    switch(headcode_number)
    {
      case 0:
        returnFlags = HEADCODE_NONE;
        break;
      case 1:
        returnFlags = HEADCODE_ALL_LAMPS;
        break;
      case 2:
        returnFlags = HEADCODE_TAIL_LIGHTS;
        break;
      case 3:
        returnFlags = HEADCODE_BRANCH;
        break;
      case 4:
        returnFlags = HEADCODE_EXPRESS;
        break;
      case 5:
        returnFlags = HEADCODE_EXPRESS_FREIGHT;
        break;
      case 6:
        returnFlags = HEADCODE_EXPRESS_FREIGHT_2;
        break;
      case 7:
        returnFlags = HEADCODE_EXPRESS_FREIGHT_3;
        break;
      case 8:
        returnFlags = HEADCODE_GOODS;
        break;
      case 9:
        returnFlags = HEADCODE_LIGHT;
        break;
      case 10:
        returnFlags = HEADCODE_THROUGH_FREIGHT;
        break;
      case 11:
        returnFlags = HEADCODE_TVS;
        break;
      default:
        returnFlags = HEADCODE_NONE;
    }
    return returnFlags;
  }

  // public string HTMLText(string text)
  // {
  //   return "<font darkshadow face=Poppins>" + text + "</font>";
  // }

  public string ReplaceStr(string s, string remove, string replace)
  {
    if (!s  or  (s.size() < 1))
      return "";

    int i = Str.Find(s, remove, 0);
    while (i >= 0)
    {
      string pre = s[,i];
      string post = s[i + remove.size(),];
      s = pre + replace + post;
      
      i = i + replace.size();
      i = Str.Find(s, remove, i);
    }

    return s;
  }
  
  public string ApplyHTMLStyling(string html, bool bSlim)
  {
    // Hack: shrink the inner HTML with a table to give us some padding.
    if (!bSlim)
    {
      // borderspace=8 
      html = ReplaceStr(html, "<body>", "<body><table border=4 cellpadding=16 bordercolor=" + Colors.Primary + "><tr><td width=100%>");
      html = ReplaceStr(html, "</body>", "</td></tr></table></body>");
      // html = ReplaceStr(html, "<body>", "<body><rect left=5% top=5% right=95%>");
      // html = ReplaceStr(html, "</body>", "</rect></body>");
    }

    // Generate a repeating background pattern.
    string bgStr = "";

    int bgOffset;
    int bgHeight = 350;
    int bgMaxHeight = 3200;
    for (bgOffset = 0; bgOffset < bgMaxHeight; bgOffset = bgOffset + bgHeight)
    {
      bgStr = bgStr + "<rect floating left=0% right=100% top=" + (string)bgOffset + " bottom=" + (string)(bgOffset + bgHeight) + ">";
      bgStr = bgStr + "<img texturegroup='<kuid:414976:103770>' textureindex=2 width=100% height=" + (string)bgHeight + ">";
      bgStr = bgStr + "</rect>";
    }

    // Fun fact - you can have multiple html/body combos in the same browser to overlay elements on top of eachother.
    // This is used in waybillmanager.gs.
    // We do that here to set our background pattern.
    // html = "<html><body><img texturegroup='<kuid:414976:103770>' textureindex=2 width=100% height=100%></body></html>" + html;
    html = "<html><body>" + bgStr + "</body></html>" + html;


    // html = "<html><body><trainz-object style=browser id='background' width=100% height=100%></body></html>" + html;
    // html = "<html><body><trainz-object style=edit-box read-only id='background' width=100% height=100%></body></html>" + html;
    // html = "<html><body><trainz-object style=graphic-button id='background' texture='<kuid:414976:103770>' width=100% height=100%></body></html>" + html;

    html = ReplaceStr(html, "<h1>", "<font darkshadow face=Poppins size=4>");
    html = ReplaceStr(html, "</h1>", "</font>");

    html = ReplaceStr(html, "<h2>", "<font shadow face=Poppins size=3>");
    html = ReplaceStr(html, "</h2>", "</font>");

    html = ReplaceStr(html, "<h3>", "<font shadow face=Poppins size=2>");
    html = ReplaceStr(html, "</h3>", "</font>");

    html = ReplaceStr(html, "<label>", "<font shadow face='Segoe UI' size=1>");
    html = ReplaceStr(html, "</label>", "</font>");

    // Custom slider styling.
    // background='file://trainz/asset/<kuid:414976:103770>/well.tga'

    string sliderStyle = "background='file://trainz/asset/<kuid2:414976:103758:1>/slider_bg.png'"
                       + " less='file://trainz/asset/<kuid2:414976:103758:1>/arrow_up.png'"
                       + " less-over='file://trainz/asset/<kuid2:414976:103758:1>/arrow_red_up.png'"
                       + " more='file://trainz/asset/<kuid2:414976:103758:1>/arrow_down.png'"
                       + " more-over='file://trainz/asset/<kuid2:414976:103758:1>/arrow_red_down.png'"
                       + " thumb='file://trainz/asset/<kuid2:414976:103758:1>/thumb.png'"
                       + " thumb-over='file://trainz/asset/<kuid2:414976:103758:1>/thumb_red.png'"
                       + " thumb-width=32 thumb-height=32 arrow-width=32 arrow-height=32"
                       ;

    html = ReplaceStr(html, "theme=ttte-slider", sliderStyle);

    return html;
  }

  public void ApplyStylingProperties()
  {
    // popup.SetElementProperty("background", "can-click-through", "1");
    // popup.SetElementProperty("background", "can-recieve-focus", "0");
    // popup.SetElementProperty("background", "texture", "<kuid:414976:103770>");
  }

  public string LabeledCheckbox(string link, bool value, string label)
  {
    return "<table><tr><td valign=center>" + HTMLWindow.CheckBox(link, value) + "</td><td valign=center><label>" + label + "</label></td></tr></table>";
  }

  public string LabeledRadio(string link, bool value, string label)
  {
    return "<table><tr><td valign=center>" + HTMLWindow.RadioButton(link, value) + "</td><td valign=center><label>" + label + "</label></td></tr></table>";
  }

  // ============================================================================
  // Name: RefreshBrowser()
  // Desc: Updates all browser parameters by reloading the HTML strings.
  // ============================================================================
  public void RefreshBrowser()
  {
    TrainzScript.Log("refreshing browser");
    if(CurrentMenu != null)
    {
      bool bSlim = false;
      if (CurrentMenu == JoystickMenu) bSlim = true;

      string html = ApplyHTMLStyling(CurrentMenu.GetMenuHTML(), bSlim);
      popup.LoadHTMLString(self.GetAsset(), html);
      ApplyStylingProperties();
      CurrentMenu.PostRefresh();
    }

    if(popup and CurrentMenu != JoystickMenu)
      popup.ResizeHeightToFit();
  }

  void SetFeatureSupported(int feature)
  {
    SupportedFeatureset = SupportedFeatureset | feature;
  }

  void SetHeadcodeSupported(int flag)
  {
    SupportedHeadcode = SupportedHeadcode | flag;
  }

  public bool GetFeatureSupported(int features)
  {
    return (SupportedFeatureset & features) == features;
  }

  public bool GetHeadcodeSupported(int flags)
  {
    return (SupportedHeadcode & flags) == flags;
  }

  public void SetupMenus()
  {
    customMenus = new CustomScriptMenu[0];
    
    if(GetFeatureSupported(FEATURE_EYES))
    {
      //eye window
      EyescriptMenu = new EyeScriptMenu();
      customMenus[customMenus.size()] = EyescriptMenu;
    
      //joystick window
      JoystickMenu = new JoystickMenu();
      customMenus[customMenus.size()] = JoystickMenu;
    }

    //lamp window
    if(GetFeatureSupported(FEATURE_LAMPS))
    {
      LampMenu = new LampMenu();
      customMenus[customMenus.size()] = LampMenu;
    }

    //livery window
    if(GetFeatureSupported(FEATURE_LIVERIES))
    {
      LiveryMenu = new LiveryMenu();
      customMenus[customMenus.size()] = LiveryMenu;
    }

    //face window
    if(GetFeatureSupported(FEATURE_FACES))
    {
      FaceMenu = new FaceMenu();
      customMenus[customMenus.size()] = FaceMenu;
    }

    //loco window
    LocoMenu = new LocoMenu();
    customMenus[customMenus.size()] = LocoMenu;

    //smoke window
    if(GetFeatureSupported(FEATURE_SMOKE))
    {
      SmokeMenu = new SmokeMenu();
      customMenus[customMenus.size()] = SmokeMenu;
    }

    if(GetFeatureSupported(FEATURE_SUBMESHES))
    {
      SubmeshMenu = new SubmeshMenu();
      customMenus[customMenus.size()] = SubmeshMenu;
    }

    if (GetFeatureSupported(FEATURE_SOUNDS))
    {
      SoundMenu = new SoundMenu();
      customMenus[customMenus.size()] = SoundMenu;
    }

    if(GetFeatureSupported(FEATURE_FACECHART))
    {
      FaceChartMenu = new FaceChartMenu();
      customMenus[customMenus.size()] = FaceChartMenu;
    }

    /*
    if (GetFeatureSupported(FEATURE_LOADS))
    {
      LoadsMenu = new LoadsMenu();
      customMenus[customMenus.size()] = LoadsMenu;
    }
    */

    if (GetFeatureSupported(FEATURE_ATTACHMENTS))
    {
      AttachmentsMenu = new AttachmentsMenu();
      customMenus[customMenus.size()] = AttachmentsMenu;
    }

    if(GetOnlineLibrary())
    {
      SocialMenu = new SocialMenu();
      customMenus[customMenus.size()] = SocialMenu;
    }

    CustomScriptMenu[] override_menus = GetCustomMenus();
    int i;
    for(i = 0; i < override_menus.size(); i++)
      customMenus[customMenus.size()] = override_menus[i];

    // Credits menu last.
    CreditsMenu = new CreditsMenu();
    customMenus[customMenus.size()] = CreditsMenu;
    
    for(i = 0; i < customMenus.size(); i++)
    {
      if (!customMenus[i])
        continue;
      
      //customMenus[i].Init(me);
      customMenus[i].base = me;
      customMenus[i].Init();
    }
  }

  void createPopupWindow()
  {
    int popupLeftOffset = (GetTTTETrainSize() - 1) * (BROWSER_WIDTH + BROWSER_TRAIN_MARGIN);

    int surveyorOffset = 0;
    if(World.GetCurrentModule() == World.SURVEYOR_MODULE)
      surveyorOffset = SURVEYOR_MENU_OFFSET;

    popup = null;
    popup = Constructors.NewBrowser();
    self.Sniff(popup, "Browser-URL", "", true);

    popup.SetCloseEnabled(false);
    //popup.SetWindowPosition(Interface.GetDisplayWidth() - BROWSER_WIDTH - POPUP_WIDTH - popupLeftOffset, (Interface.GetDisplayHeight() / 2) - (POPUP_HEIGHT / 2) + surveyorOffset);
    int popupWidth = POPUP_WIDTH;
    if(CurrentMenu != null)
      popupWidth = CurrentMenu.GetMenuWidth();
    
    popup.SetWindowPosition(Interface.GetDisplayWidth() - BROWSER_WIDTH - popupWidth - popupLeftOffset, (Interface.GetDisplayHeight() / 2) - (POPUP_HEIGHT / 2) + surveyorOffset);
    popup.SetWindowSize(popupWidth, POPUP_HEIGHT);
    popup.SetWindowStyle(Browser.STYLE_HUD_FRAME);
    popup.SetMovableByDraggingBackground(true);
    popup.SetWindowVisible(true);
    //popup.LoadHTMLString(GetAsset(), GetMenuHTML());
  }

  void closePopup()
  {
    popup = null;
    CurrentMenu = null;
    RefreshBrowser();
  }

  // ============================================================================
  // Name: TickThread()
  // Desc: Ticks the current menu
  // ============================================================================

  thread void TickThread(CustomScriptMenu menu)
  {
    if(menu._tick_running)
      return;
    menu._tick_running = true;

    while(CurrentMenu == menu or (menu.AlwaysTick() and menu._tick_running))
    {
      if(menu and menu.GetTickInterval() > 0.0 and menu._tick_running)
      {
        menu.Tick();
        self.Sleep(menu.GetTickInterval());
      }
      else
        self.Sleep(0.1);
    }

    //tell the menu to close
    menu.Close();

    menu._tick_running = false;
  }
  
  // ============================================================================
  // Name: GetTTTELocomotiveSettings()
  // Desc: Retrieves the settings Soup from the TTTELocomotive Settings asset.
  // ============================================================================
  public Soup GetTTTELocomotiveSettings()
  {
    if(TTTELocoLibrary)
      return TTTELocoLibrary.GetSettings();

    return Constructors.NewSoup();
  }

  //Online fuctions
  public TTTEOnline GetOnlineLibrary()
  {
    if(TTTELocoLibrary)
      return TTTELocoLibrary.GetOnlineLibrary();

    return null;
  }

  public bool ShouldShowPopup()
  {
    return false;
  }

  bool InternalShouldShowPopup(Vehicle vehicle)
  {
    TTTEBase loco = cast<TTTELocomotive>(vehicle);
    if (loco) return loco.ShouldShowPopup();

    loco = cast<TTTEWagon>(vehicle);
    if (loco) return loco.ShouldShowPopup();

    return false;
  }

  int GetTTTETrainIndex()
  {
    if (AttachParent) return AttachParent.GetTTTETrainSize();
    
    //is_TTTELocomotive
    Vehicle[] vehicles = self.GetMyTrain().GetVehicles();
    int num_vehicles = 0;
    int i;
    for(i = 0; i < vehicles.size(); i++)
    {
      bool is_TTTE = InternalShouldShowPopup(vehicles[i]);

      if(me == vehicles[i])
        return num_vehicles;
      
      if(is_TTTE)
        num_vehicles++;
    }

    return -1;
  }

  int GetTTTETrainSize()
  {
    if (AttachParent) return AttachParent.GetTTTETrainSize();
    
    //is_TTTELocomotive
    Vehicle[] vehicles = self.GetMyTrain().GetVehicles();
    int num_vehicles = 0;
    int i;
    for(i = 0; i < vehicles.size(); i++)
    {
      if(InternalShouldShowPopup(vehicles[i]))
        num_vehicles++;
    }

    return num_vehicles;
  }

  // ============================================================================
  // Name: ConfigureHeadcodeLamps()
  // Desc: Sets the lamp arrangement from the headcode variable
  // Lamp names are fairly self-explanatory, but here is the full name for each lamp:
  // lamp_tc  = Top Center , lamp_bc = Bottom Center , Lamp_bl = Bottom Left , lamp_br = Bottom Right
  // ============================================================================
  public void ConfigureHeadcodeLamps()
  {
    // We are going to use SetFXAttachment to set the lamps in the correct positions.
    // This is using the names of the lamps that are in the effects container of the locomotive.
    if ((m_headCode & HEADCODE_BL) != 0) self.SetFXAttachment("lamp_bl", headlight_asset);
    else self.SetFXAttachment("lamp_bl", null);
    if ((m_headCode & HEADCODE_BC) != 0) self.SetFXAttachment("lamp_bc", headlight_asset);
    else self.SetFXAttachment("lamp_bc", null);
    if ((m_headCode & HEADCODE_BR) != 0) self.SetFXAttachment("lamp_br", headlight_asset);
    else self.SetFXAttachment("lamp_br", null);
    if ((m_headCode & HEADCODE_TC) != 0) self.SetFXAttachment("lamp_tc", headlight_asset);
    else self.SetFXAttachment("lamp_tc", null);
  }

  // ============================================================================
  // Name: ToggleExtraLamp()
  // Desc: Toggles the state of a custom lamp effect
  // ============================================================================
  public void ToggleExtraLamp(int TargetLamp)
  {
    ExtraLampVisibility[TargetLamp] = !ExtraLampVisibility[TargetLamp];
    string effectName = ExtraLampsContainer.GetIndexedTagName(TargetLamp);
    if(ExtraLampVisibility[TargetLamp])
      self.SetFXAttachment(effectName, ExtraLampAssets[TargetLamp]);
    else
      self.SetFXAttachment(effectName, null);
  }


  // ============================================================================
  // Name: UpdateHeadlightColor()
  // Desc: Update the headlight color.
  // ============================================================================
  public void UpdateHeadlightColor()
  {
    if (LampMenu != null and CurrentMenu == LampMenu and popup and popup.GetWindowVisible())
    {
      headlightScale = Str.ToFloat(popup.GetElementProperty("headlight-intensity", "value"));
      headlightR = Str.ToFloat(popup.GetElementProperty("headlight-r", "value"));
      headlightG = Str.ToFloat(popup.GetElementProperty("headlight-g", "value"));
      headlightB = Str.ToFloat(popup.GetElementProperty("headlight-b", "value"));
    }

    float scale = headlightScale * headlightScale;

    self.SetHeadlightColor(headlightR * scale * headlightIntensity, headlightG * scale * headlightIntensity, headlightB * scale * headlightIntensity);
  }


  // ============================================================================
  // Name: LightStyleThread()
  // Desc: Background thread for updating light styles.
  // ============================================================================
  bool bLightStyleThreadRunning = false;
  thread void LightStyleThread(void)
  {
    if (bLightStyleThreadRunning)
      return;
    bLightStyleThreadRunning = true;

    float time = 0;
    while (lightStyle != -1)
    {
      headlightIntensity = LightStyle.AnimateLight(time, LightStyle.Get(lightStyle));
      UpdateHeadlightColor();

      time = time + 0.1;
      self.Sleep(0.1);
    }

    bLightStyleThreadRunning = false;
  }


  // ============================================================================
  // Name: SetLightStyle()
  // Desc: Set a custom lamp style
  // ============================================================================
  public void SetLightStyle(int style)
  {
    if (lightStyle == style)
      return;
    
    lightStyle = style;
    if (lightStyle != -1)
    {
      LightStyleThread();
    }
  }


  // ============================================================================
  // Name: BufferThread()
  // Desc: Buffer management thread
  // ============================================================================
  thread void BufferThread()
  {

  }


  // ============================================================================
  // Name: ConfigureSkins()
  // Parm:  None
  // Desc:
  // ============================================================================
  public void ConfigureSkins()
  {
    TrainzScript.Log("Setting skin to " + (string)skinSelection);

    int MainTextureGroupSize = 0;
    int BogeyTextureGroupSize = 0;
    //determine texturegroup offset
    int i;

    for(i = 0; i < LiveryTextureOptions.CountTags(); i++)
    {
      string TextureName = LiveryTextureOptions.GetIndexedTagName(i);
      string TextureMode = LiveryTextureOptions.GetNamedTag(TextureName);
      if(TextureMode == "none")
      {
        MainTextureGroupSize = MainTextureGroupSize + 1;
      }
      else if(TextureMode == "diffusenormal")
      {
        MainTextureGroupSize = MainTextureGroupSize + 2;
      }
      else if(TextureMode == "pbrstandard")
      {
        MainTextureGroupSize = MainTextureGroupSize + 3;
      }
    }
    for(i = 0; i < BogeyLiveryTextureOptions.CountTags(); i++)
    {
      string TextureName = BogeyLiveryTextureOptions.GetIndexedTagName(i);
      string TextureMode = BogeyLiveryTextureOptions.GetNamedTag(TextureName);
      if(TextureMode == "none")
      {
        BogeyTextureGroupSize = BogeyTextureGroupSize + 1;
      }
      else if(TextureMode == "diffusenormal")
      {
        BogeyTextureGroupSize = BogeyTextureGroupSize + 2;
      }
      else if(TextureMode == "pbrstandard")
      {
        BogeyTextureGroupSize = BogeyTextureGroupSize + 3;
      }
    }

    TrainzScript.Log("Found texturegroup size of " + (string)MainTextureGroupSize + " and bogey texturegroup size of " + (string)BogeyTextureGroupSize);

    //increment this value for each texture, to loop along
    //use texturegroup offset
    m_copySkin = skinSelection * (MainTextureGroupSize + BogeyTextureGroupSize);

    for(i = 0; i < LiveryTextureOptions.CountTags(); i++)
    {
      string TextureName = LiveryTextureOptions.GetIndexedTagName(i);
      string TextureMode = LiveryTextureOptions.GetNamedTag(TextureName);

      Asset textureSource = textureSet;
      int textureBase = m_copySkin;
      int maxTextureCount = 3;

      bool bModifyAlbedo = true;
      bool bModifyParameter = true;

      // Does this material have an override?
      if (m_materialOverrides and m_materialOverrides[i])
      {
        textureSource = m_materialOverrides[i].asset;
        textureBase = m_materialOverrides[i].baseTextureIndex;
        maxTextureCount = m_materialOverrides[i].numTextures;
        if (!m_bOverridesAffectAlbedo)
          bModifyAlbedo = false;
        if (!m_bOverridesAffectParameters)
          bModifyParameter = false;
      }

      if(TextureMode == "none")
      {
        if (bModifyAlbedo) self.SetFXTextureReplacement(TextureName,textureSource,textureBase);
        else self.SetFXTextureReplacement(TextureName,textureSet,m_copySkin);

        m_copySkin = m_copySkin + 1;
      }
      else if(TextureMode == "diffusenormal")
      {
        if (bModifyAlbedo) self.SetFXTextureReplacement(TextureName + "_diffuse",textureSource,textureBase);
        else self.SetFXTextureReplacement(TextureName + "_diffuse",textureSet,m_copySkin);

        if (maxTextureCount > 1 and bModifyParameter) self.SetFXTextureReplacement(TextureName + "_normal",textureSource,textureBase + 1);
        else if (!bModifyParameter) self.SetFXTextureReplacement(TextureName + "_normal",textureSet,m_copySkin+1);
        else self.SetFXTextureReplacement(TextureName + "_normal",null,0);

        m_copySkin = m_copySkin + 2;
      }
      else if(TextureMode == "pbrstandard")
      {
        if (bModifyAlbedo) self.SetFXTextureReplacement(TextureName + "_albedo",textureSource,textureBase);
        else self.SetFXTextureReplacement(TextureName + "_albedo",textureSet,m_copySkin);

        if (maxTextureCount > 1 and bModifyParameter) self.SetFXTextureReplacement(TextureName + "_normal",textureSource,textureBase + 1);
        else if (!bModifyParameter) self.SetFXTextureReplacement(TextureName + "_normal",textureSet,m_copySkin+1);
        else self.SetFXTextureReplacement(TextureName + "_normal",null,0);
        
        if (maxTextureCount > 2 and bModifyParameter) self.SetFXTextureReplacement(TextureName + "_parameter",textureSource,textureBase + 2);
        else if (!bModifyParameter) self.SetFXTextureReplacement(TextureName + "_parameter",textureSet,m_copySkin+2);
        else self.SetFXTextureReplacement(TextureName + "_parameter",null,0);
        
        m_copySkin = m_copySkin + 3;
      }
      else
      {
        TrainzScript.Log("Livery mode " + TextureMode + " is not supported!");
      }
    }

    //bogey liveries
    Bogey[] myBogies = self.GetBogeyList();

    int currentBogey;
    for(currentBogey = 0; currentBogey < myBogies.size(); currentBogey++)
    {
      if(myBogies[currentBogey])
      {
        m_copySkinBogey = m_copySkin;
        Bogey ActiveBogey = myBogies[currentBogey];

        for(i = 0; i < BogeyLiveryTextureOptions.CountTags(); i++)
        {
          string TextureName = BogeyLiveryTextureOptions.GetIndexedTagName(i);
          string TextureMode = BogeyLiveryTextureOptions.GetNamedTag(TextureName);

          Asset textureSource = textureSet;
          int textureBase = m_copySkinBogey;
          int maxTextureCount = 3;

          // Does this material have an override?
          int overrideIndex = LiveryTextureOptions.CountTags() + i;
          if (m_materialOverrides and m_materialOverrides[overrideIndex])
          {
            textureSource = m_materialOverrides[overrideIndex].asset;
            textureBase = m_materialOverrides[overrideIndex].baseTextureIndex;
            maxTextureCount = m_materialOverrides[overrideIndex].numTextures;
          }

          if(TextureMode == "none")
          {
            ActiveBogey.SetFXTextureReplacement(TextureName,textureSource,textureBase);

            m_copySkinBogey = m_copySkinBogey + 1;
          }
          else if(TextureMode == "diffusenormal")
          {
            ActiveBogey.SetFXTextureReplacement(TextureName + "_diffuse",textureSource,textureBase);

            if (maxTextureCount > 1) ActiveBogey.SetFXTextureReplacement(TextureName + "_normal",textureSource,textureBase + 1);
            else ActiveBogey.SetFXTextureReplacement(TextureName + "_normal",null,0);

            m_copySkinBogey = m_copySkinBogey + 2;
          }
          else if(TextureMode == "pbrstandard")
          {
            ActiveBogey.SetFXTextureReplacement(TextureName + "_albedo",textureSource,textureBase);
            if (maxTextureCount > 1) ActiveBogey.SetFXTextureReplacement(TextureName + "_normal",textureSource,textureBase + 1);
            else ActiveBogey.SetFXTextureReplacement(TextureName + "_normal",null,0);

            if (maxTextureCount > 2) ActiveBogey.SetFXTextureReplacement(TextureName + "_parameter",textureSource,textureBase + 2);
            else ActiveBogey.SetFXTextureReplacement(TextureName + "_parameter",null,0);

            m_copySkinBogey = m_copySkinBogey + 3;
          }
          else
          {
            TrainzScript.Log("Livery mode " + TextureMode + " is not supported!");
          }
        }
      }
    }
  }

    
  // ============================================================================
  // Name: OverrideMaterial()
  // Parm: .
  // Desc: Override a material.
  // ============================================================================
  public void OverrideMaterial(int materialIndex, Asset materialAsset, int baseTextureIndex, int materialTextureCount)
  {
    if (!m_materialOverrides or materialIndex < 0 or materialIndex >= m_materialOverrides.size())
      return;
    
    MaterialOverride override = null;
    if (materialAsset)
    {
      override = new MaterialOverride();
      override.asset = materialAsset;
      override.baseTextureIndex = baseTextureIndex;
      override.numTextures = materialTextureCount;
    }

    m_materialOverrides[materialIndex] = override;
    ConfigureSkins();
  }

  public MaterialOverride GetMaterialOverride(int materialIndex)
  {
    if (!m_materialOverrides or materialIndex < 0 or materialIndex >= m_materialOverrides.size())
      return null;

    return m_materialOverrides[materialIndex];
  }


  // ============================================================================
  // Name: ConfigureFaces()
  // Parm:  None
  // Desc: Configures the locomotive face. Uses a switch with faceSelection to determine the correct face to display.
  // ============================================================================
  public void ConfigureFaces()
  {
    TrainzScript.Log("Setting face to " + (string)faceSelection);
    //clear our faces
    int i;
    for(i = 0; i < FacesContainer.CountTags(); i++)
      self.SetMeshVisible(FacesContainer.GetIndexedTagName(i), false, 0.0);

    //DLS faces
    self.SetFXAttachment("face", null);

    bool showEyes = true;
    //set our active face to be visible
    if(faceSelection > -1)
    {
      self.SetMeshVisible(FacesContainer.GetIndexedTagName(faceSelection), true, 0.0);
      string activeFaceMesh = FacesContainer.GetIndexedTagName(faceSelection);

      showEyes = (SmokeboxContainer.GetIndexForNamedTag(activeFaceMesh) == -1);
    }
    else if(DLSfaceSelection > -1)
    {
      Asset FaceAsset = InstalledDLSFaces[DLSfaceSelection];
      self.SetFXAttachment("face", FaceAsset);
      Soup FaceExtensions = FaceAsset.GetConfigSoup().GetNamedSoup("extensions");
      string type = FaceExtensions.GetNamedTag("type");
      showEyes = (type != "smokebox");
    }

    //determine if this is a smokebox mesh
    if(showEyes)
    {
      self.SetMeshVisible("eye_l", true, 0.0);
      self.SetMeshVisible("eye_r", true, 0.0);
    }
    else
    {
      self.SetMeshVisible("eye_l", false, 0.0);
      self.SetMeshVisible("eye_r", false, 0.0);
    }
  }

  // ============================================================================
  // Name: UpdateSmoke()
  // Desc: Update all smoke values.
  // ============================================================================
  public void UpdateSmoke()
  {
    int i;
    for(i = 0; i < SmokeEdits.CountTags(); i++)
    {
      Soup CurrentSmoke = SmokeEdits.GetNamedSoup((string)i);
      int curProperty;
      for(curProperty = 0; curProperty < CurrentSmoke.CountTags(); curProperty++)
      {
        string curTagName = CurrentSmoke.GetIndexedTagName(curProperty);
        if(curTagName != "active" and curTagName != "expanded")
        {
          float value = CurrentSmoke.GetNamedTagAsFloat(curTagName);
          int phase = 0;
          TrainzScript.Log("Attempting to set " + curTagName + " to " + (string)value + " for smoke" + (string)i);
          if(curTagName == "rate") self.SetPFXEmitterRate(i, phase, value);
          if(curTagName == "velocity") self.SetPFXEmitterVelocity(i, phase, value);
          if(curTagName == "lifetime") self.SetPFXEmitterLifetime(i, phase, value);
          if(curTagName == "minsize") self.SetPFXEmitterMinSize(i, phase, value);
          if(curTagName == "maxsize") self.SetPFXEmitterMaxSize(i, phase, value);

        }
      }
    }
  }

  void OnlineUpdate(Message msg)
  {
    Soup parameters = msg.paramSoup;
    string user = parameters.GetNamedTag("username");
    Str.ToLower(user);
    string friendLower = Str.CloneString(assignedFriend);
    Str.ToLower(friendLower);

    if(user == friendLower)
    {
      EyeFrame[] eyeQueueTemp = new EyeFrame[0];
      //eyeQueue

      int newSelection = parameters.GetNamedTagAsInt("faceSelection", faceSelection);
      if(newSelection != faceSelection)
      {
        faceSelection = newSelection;
        if(faceSelection >= FacesContainer.CountTags())
          faceSelection = FacesContainer.CountTags() - 1;
        ConfigureFaces();
      }

      float dccValue = parameters.GetNamedTagAsFloat("dccValue", 0.0);
      self.GetMyTrain().SetDCCThrottle(dccValue);

      int packetSize = parameters.GetNamedTagAsInt("packetSize", 50);
      int i;
      for(i = 0; i < packetSize; i++)
      {
        Soup frameSoup = parameters.GetNamedSoup((string)i);
        EyeFrame frame = new EyeFrame();
        frame.x = frameSoup.GetNamedTagAsFloat("eyeX");
        frame.y = frameSoup.GetNamedTagAsFloat("eyeY");
        eyeQueueTemp[eyeQueueTemp.size()] = frame;
      }
      //eyeX = parameters.GetNamedTagAsFloat("eyeX");
      //eyeY = parameters.GetNamedTagAsFloat("eyeY");

      //decide whether to append or replace
      int dist = eyeQueue.size() - eyeQueueFrame;

      //if we get more than 30 frames behind, replace
      if(dist > 30)
      {
        eyeQueueFrame = 0;
        eyeQueue = eyeQueueTemp;
      }
      else
      {
        for(i = 0; i < eyeQueueTemp.size(); i++)
          eyeQueue[eyeQueue.size()] = eyeQueueTemp[i];
      }
    }
  }

  public Soup GetOnlineDesc()
  {
    Soup soup = Constructors.NewSoup();
    soup.SetNamedTag("type", "locoDesc");
    soup.SetNamedTag("targetUser", assignedFriend);

    //config soups are locked
    Soup facesSoup = Constructors.NewSoup();
    facesSoup.Copy(FacesContainer);

    soup.SetNamedSoup("facesContainer", facesSoup);

    return soup;
  }
  
  // Load mesh effects from the config.
  void LoadMeshEffects()
  {
    MeshAttachments = new string[0];

    Soup meshTable = myConfig.GetNamedSoup("mesh-table");
    
    int iMesh;
    int iEffect;

    for(iMesh = 0; iMesh < meshTable.CountTags(); ++iMesh)
    {
      string meshName = meshTable.GetIndexedTagName(iMesh);
      Soup mesh = meshTable.GetNamedSoup(meshName);
      if (!mesh)
        continue;
      
      Soup effects = mesh.GetNamedSoup("effects");
      if (!effects)
        continue;

      for (iEffect = 0; iEffect < effects.CountTags(); ++iEffect)
      {
        string effectName = effects.GetIndexedTagName(iEffect);

        if (effectName == "face" or TrainUtil.HasPrefix(effectName, "lamp") or TrainUtil.HasPrefix(effectName, "couple"))
          continue;
        
        Soup effect = effects.GetNamedSoup(effectName);
        if (!effect)
          continue;
        
        string effectKind = effect.GetNamedTag("kind");
        if (effectKind != "attachment")
          continue;
        
        MeshAttachments[MeshAttachments.size()] = effectName;
      }
    }

    if (MeshAttachments.size())
    {
      SetFeatureSupported(FEATURE_ATTACHMENTS);
    }
  }

  thread void LoadMaterialsPalette()
  {
    AsyncQueryHelper query = m_materialsPalette.CacheConfigSoup();
    query.SynchronouslyWaitForResults();

    int ec = query.GetQueryErrorCode();

    if (!query.IsErrorCode(ec))
    {
      Soup config = m_materialsPalette.GetConfigSoup();
      m_materialPaletteSize = config.GetNamedSoup("textures").CountTags() / 3;
    }
  }

  public void BaseInit(Asset asset)
  {
    TTTELocoLibrary = cast<tttelib>World.GetLibrary(asset.LookupKUIDTable("tttelocomotive"));

    ScriptAsset = World.GetLibrary(asset.LookupKUIDTable("tttelocomotive")).GetAsset();
    myConfig = asset.GetConfigSoup();
    
    if (TTTELocoLibrary)
    {
      m_materialsPalette = TTTELocoLibrary.GetMaterialsAsset();

      if (m_materialsPalette)
      {
        LoadMaterialsPalette();
      }
    }

    // TRS22, trainzbuild 5.0
    // at some point switch to this
    // myConfig = asset.GetConfigSoupCached();

    ScriptCredits = ScriptAsset.GetLocalisedDescription();
    ExtensionsContainer = myConfig.GetNamedSoup("extensions");

    strTable = ScriptAsset.GetStringTable(); // String table to be used for obtaining information inside the Config

    // default to no face.
    faceSelection = -1;
    DLSfaceSelection = -1;

    
    BuffersContainer = ExtensionsContainer.GetNamedSoup("buffers");
    if(BuffersContainer.CountTags() > 0)
    {
      SetFeatureSupported(FEATURE_BUFFERS);
      BufferThread();
    }

    LiveryContainer = ExtensionsContainer.GetNamedSoup("liveries");
    LiveryTextureOptions = ExtensionsContainer.GetNamedSoup("livery-textures");
    BogeyLiveryTextureOptions = ExtensionsContainer.GetNamedSoup("bogey-livery-textures");
    SubmeshContainer = ExtensionsContainer.GetNamedSoup("submeshes");
    SoundContainer = ExtensionsContainer.GetNamedSoup("sfx");

    eyeTranslateX = ExtensionsContainer.GetNamedTagAsBool("eye-translate-x", false);
    eyeTranslateY = ExtensionsContainer.GetNamedTagAsBool("eye-translate-y", false);

    eyeTranslateXScale = ExtensionsContainer.GetNamedTagAsFloat("eye-translate-x-scale", eyeTranslateXScale);
    eyeTranslateYScale = ExtensionsContainer.GetNamedTagAsFloat("eye-translate-y-scale", eyeTranslateYScale);

    if(LiveryContainer.CountTags()) SetFeatureSupported(FEATURE_LIVERIES);
    if(SubmeshContainer.CountTags()) SetFeatureSupported(FEATURE_SUBMESHES);
    if(SoundContainer.CountTags()) SetFeatureSupported(FEATURE_SOUNDS);

    ProductQueue[] queues = self.GetQueues();
    if(queues and queues.size() != 0) SetFeatureSupported(FEATURE_LOADS);

    Soup KUIDTable = myConfig.GetNamedSoup("kuid-table");

    // Idle coupler mesh must have a default-mesh tag in the effects container or else it will not show.
    if(SoupHasTag(KUIDTable, "coupler_idle")) coupler_idle = asset.FindAsset("coupler_idle");
    if(SoupHasTag(KUIDTable, "coupler_coupled")) coupler_coupled = asset.FindAsset("coupler_coupled");

    if(SoupHasTag(KUIDTable, "lamp")) headlight_asset = asset.FindAsset("lamp");

    if (headlight_asset and headlight_asset.SupportsTrainzBuildVersion(5.9))
    {
      m_bUsesForwardPlusHeadlights = true;

      // Disable the native headlight.
      self.SetHeadlightColor(0.0, 0.0, 0.0);
    }
    else
    {
      m_bUsesForwardPlusHeadlights = false;
    }

    if(SoupHasTag(KUIDTable, "liveries")) textureSet = asset.FindAsset("liveries"); // Grab the textures we need for the livery swapping

    int numMaterialOverrides = 0;
    if (LiveryTextureOptions)
    {
      numMaterialOverrides = numMaterialOverrides + LiveryTextureOptions.CountTags();
    }
    if (BogeyLiveryTextureOptions)
    {
      numMaterialOverrides = numMaterialOverrides + BogeyLiveryTextureOptions.CountTags();
    }

    m_materialOverrides = new MaterialOverride[numMaterialOverrides];

    LoadMeshEffects();
  }

  string TTTEGetDescriptionHTML(void)
  {
    HTMLBuffer output = HTMLBufferStatic.Construct();

    output.Print("<html><body>");
    output.Print("<table cellspacing=2>");

    if(GetFeatureSupported(FEATURE_LAMPS))
    {
      //lamp icon
      // // option to change headcode, this displays inside the ? HTML window in surveyor.
      output.Print("<tr><td>");
      output.Print("<a href=live://property/headcode_lamps><img kuid='<kuid:414976:103609>' width=32 height=32></a>");
      output.Print("</td></tr>");
      //lamp status
      string headcodeLampStr = "<a href=live://property/headcode_lamps>" + HeadcodeDescription(m_headCode) + "</a>";
      output.Print("<tr><td>");
      output.Print(strTable.GetString1("headcode_select", headcodeLampStr));
      output.Print("</td></tr>");
    }
    
    if(GetFeatureSupported(FEATURE_LIVERIES))
    {
      //livery window
      output.Print("<tr><td>");
      output.Print("<a href=live://property/skin><img kuid='<kuid:414976:103610>' width=32 height=32></a>");
      output.Print("</td></tr>");

      //livery status
      string classSkinStr = "<a href=live://property/skin>" + LiveryContainer.GetNamedTag(LiveryContainer.GetIndexedTagName(skinSelection)) + "</a>";
      output.Print("<tr><td>");
      output.Print(strTable.GetString1("skin_select", classSkinStr));
      output.Print("</td></tr>");
    }

    if(GetFeatureSupported(FEATURE_FACES))
    {
      //face window
      output.Print("<tr><td>");
      output.Print("<a href=live://property/faces><img kuid='<kuid:414976:105808>' width=32 height=32></a>");
      output.Print("</td></tr>");

      //face status
      string FaceStr = "";
      if(faceSelection > -1)
        FaceStr = FacesContainer.GetNamedTag(FacesContainer.GetIndexedTagName(faceSelection));
      else if(DLSfaceSelection > -1)
      {
        Asset DLSFace = InstalledDLSFaces[DLSfaceSelection];
        StringTable FaceStrTable = DLSFace.GetStringTable();
        FaceStr = FaceStrTable.GetString("displayname");
        if(!FaceStr or FaceStr == "")
          FaceStr = DLSFace.GetLocalisedName();
      }

      string classFaceStr = "<a href=live://property/faces>" + FaceStr + "</a>";
      output.Print("<tr><td>");
      output.Print(strTable.GetString1("faces_select", classFaceStr));
      output.Print("</td></tr>");
    }

    if (GetFeatureSupported(FEATURE_ATTACHMENTS))
    {
      output.Print("<tr><td>");
      output.Print("Attachments:");
      output.Print("</td></tr>");

      int i;
      for (i = 0; i < MeshAttachments.size(); i++)
      {
        output.Print("<tr><td>");
        output.Print("<a href='live://property/attachment-" + (string)i + "'>");
        output.Print(MeshAttachments[i]);
        output.Print("</a>");
        output.Print("</td></tr>");
      }
      
    }

    return output.AsString();
  }

  // Base property accessors.
  string TTTEGetPropertyType(string p_propertyID)
  {
    if (p_propertyID == "headcode_lamps") return "list";
    if (p_propertyID == "faces") return "list";
    if (p_propertyID == "skin") return "list";
    if (TrainUtil.HasPrefix(p_propertyID, "attachment-")) return "asset-list,MESH|SY|TR";

    return "";
  }

  string TTTEGetPropertyName(string p_propertyID)
  {
    if (p_propertyID == "headcode_lamps") return strTable.GetString("headcode_name");
    if (p_propertyID == "faces") return strTable.GetString("faces_name");
    if (p_propertyID == "skin") return strTable.GetString("skin_name");
    if (TrainUtil.HasPrefix(p_propertyID, "attachment-")) return "Attachment";

    return "";
  }

  string TTTEGetPropertyDescription(string p_propertyID)
  {
    if (p_propertyID == "headcode_lamps") return strTable.GetString("headcode_description");
    if(p_propertyID == "faces") return strTable.GetString("faces_description");
    if(p_propertyID == "skin") return strTable.GetString("skin_description");
    if (TrainUtil.HasPrefix(p_propertyID, "attachment-")) return "Set an attachment effect.";

    return "";
  }

  public string[] TTTEGetPropertyElementList(string p_propertyID)
  {
    int i;
    string[] result = new string[0];

    if (p_propertyID == "headcode_lamps")
    {
      for (i = 0; i < 12; i++) // Let us loop through the entire possible headcodes and list them all.
      {
        result[i] = HeadcodeDescription(GetHeadcodeFlags(i));
      }
    }
    else if (p_propertyID == "faces")
    {
      for(i = 0; i < FacesContainer.CountTags(); i++) // Let us loop through the entire possible faces and list them all.
      {
        result[i] = FacesContainer.GetNamedTag(FacesContainer.GetIndexedTagName(i));
      }
    }
    else if (p_propertyID == "skin")
    {
      for(i = 0; i < LiveryContainer.CountTags(); i++) // Let us loop through the entire possible skins and list them all.
      {
          result[i] = LiveryContainer.GetNamedTag(LiveryContainer.GetIndexedTagName(i));
      }
    }
    else
    {
      result = null;
    }

    return result;
  }

  bool TTTESetPropertyValue(string p_propertyID, string p_value, int p_index)
  {
    if (p_propertyID == "headcode_lamps")
    {
      if (p_index > -1 and p_index < 12)
      {
        m_headCode = GetHeadcodeFlags(p_index);
        ConfigureHeadcodeLamps();
      }
      return true;
    }
    if (p_propertyID == "faces")
    {
      if (p_index > -1 and p_index < FacesContainer.CountTags())
      {
        faceSelection = p_index;
        DLSfaceSelection = -1;
        ConfigureFaces();
      }
      return true;
    }
    if (p_propertyID == "skin")
    {
      if (p_index > -1 and p_index < LiveryContainer.CountTags())
      {
        skinSelection = p_index;
        ConfigureSkins();
      }
      return true;
    }

    return false;
  }

  bool TTTESetPropertyValue(string p_propertyID, GSObject p_value, string p_readableName)
  {
    if (TrainUtil.HasPrefix(p_propertyID, "attachment-"))
    {
      string command = p_propertyID["attachment-".size(),];
      int index = Str.ToInt(command);
      Asset meshAsset = cast<Asset>(p_value);
      self.SetFXAttachment(MeshAttachments[index], meshAsset);

      RefreshBrowser();
      return true;
    }

    return false;
  }

  // ============================================================================
  // Custom Override Functions
  // Desc: Override the following functions in tttestub.gs to provide custom functionality.
  // ============================================================================

  // ============================================================================
  // Name: GetCustomMenus()
  // Desc: Return a list of custom script menus supported by this locomotive.
  // ============================================================================
  public CustomScriptMenu[] GetCustomMenus()
  {
    return new CustomScriptMenu[0];
  }
};