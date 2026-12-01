include "tttemenu.gs"


class LiveryMenu isclass CustomScriptMenu
{
  public bool IsCore() { return true; }
  
  int overrideSelection = -1;

  string GetLicenseHTML()
  {
    HTMLBuffer output = HTMLBufferStatic.Construct();
    output.Print("<html><body>");

    if (base.myConfig)
    {
      string license = base.myConfig.GetNamedTag("license");
      if (license and license != "")
      {
        output.Print("<table cellpadding=4><tr><td width=100% bgcolor=" + Colors.DarkGray + ">");

        output.Print("<font shadow face='Courier New' size=-2>");
        output.Escape(license);
        output.Print("</font>");

        output.Print("</td></tr></table>");
      }
    }

    output.Print("</body></html>");
    return output.AsString();
  }

  public void PostRefresh()
  {
    base.popup.SetElementProperty("license", "html", GetLicenseHTML());
  }

  public string GetMenuHTML()
  {
    HTMLBuffer output = HTMLBufferStatic.Construct();
    output.Print("<html><body>");
    //output.Print("<a href='live://return' tooltip='" + strTable.GetString("tooltip_return") + "'><b><font>" + strTable.GetString("menu") + "</font></b></a>");
    output.Print("<h1><b>Liveries</h1>");
    output.Print("<br>");
    // output.Print("<label>" + base.strTable.GetString("skin_description") + "</label>");
    // output.Print("<br>");

    output.Print("<table>");
    output.Print("<tr> <td width='300'></td> </tr>");
    bool rowParity = false;
    int i;
    for(i = 0; i < base.LiveryContainer.CountTags(); i++)
    {
      rowParity = !rowParity;
      string liveryName = base.LiveryContainer.GetNamedTag(base.LiveryContainer.GetIndexedTagName(i));
      if (rowParity)
        output.Print("<tr bgcolor=" + Colors.Primary + ">");
      else
        output.Print("<tr bgcolor=" + Colors.PrimaryDark + ">");

      output.Print("<td>");
      if(i != base.skinSelection)
        output.Print("<a href='live://livery_set/" + i + "'>");

      output.Print("<label>" + liveryName + "</label>");

      if(i != base.skinSelection)
        output.Print("</a>");

      output.Print("</td>");
      output.Print("</tr>");
    }
    output.Print("</table>");

    output.Print("<br>");
    output.Print("<h1><b>Overrides</h1>");
    output.Print("<br>");

    output.Print("<table>");
    output.Print("<tr> <td width='300'></td> </tr>");

    rowParity = false;
    for (i = 0; i < base.LiveryTextureOptions.CountTags(); i++)
    {
      rowParity = !rowParity;
      string overrideName = base.LiveryTextureOptions.GetIndexedTagName(i);
      if (rowParity)
        output.Print("<tr bgcolor=" + Colors.Primary + ">");
      else
        output.Print("<tr bgcolor=" + Colors.PrimaryDark + ">");

      output.Print("<td>");

      if(i != overrideSelection)
        output.Print("<a href='live://override_select/" + i + "'>");

      output.Print("<label>" + overrideName + "</label>");

      if(i != overrideSelection)
        output.Print("</a>");

      output.Print("</td>");
      output.Print("</tr>");
    }

    for (i = 0; i < base.BogeyLiveryTextureOptions.CountTags(); i++)
    {
      rowParity = !rowParity;
      string overrideName = base.BogeyLiveryTextureOptions.GetIndexedTagName(i);
      if (rowParity)
        output.Print("<tr bgcolor=" + Colors.Primary + ">");
      else
        output.Print("<tr bgcolor=" + Colors.PrimaryDark + ">");

      output.Print("<td>");

      int overrideIndex = base.LiveryTextureOptions.CountTags() + i;

      if(overrideIndex != overrideSelection)
        output.Print("<a href='live://override_select/" + overrideIndex + "'>");

      output.Print("<label>" + overrideName + "</label>");

      if(overrideIndex != overrideSelection)
        output.Print("</a>");

      output.Print("</td>");
      output.Print("</tr>");
    }
    output.Print("</table>");

    output.Print("<br>");
    if (overrideSelection >= 0)
    {
      // Show the override options.
      int numOverrides = base.GetMaterialPaletteSize();

      output.Print("<label><b>NOTE: Certain creators may have policies against reskinning.</label>");
      output.Print("<br>");

      if (base.myConfig)
      {
        string license = base.myConfig.GetNamedTag("license");
        if (license and license != "")
        {
          output.Print("<label><b>Check the license text before continuing:</label>");
          output.Print("<br>");

          output.Print("<trainz-object style=browser id='license' width=90% height=150></trainz-object>");
          output.Print("<br>");
          output.Print("<br>");
        }
      }
      
      int numColumns = 8;
      int numRows = (numOverrides + numColumns - 1) / numColumns;

      MaterialOverride override = base.GetMaterialOverride(overrideSelection);
      if (override)
      {
        output.Print("<a href='live://override_clear'><label>Clear Override</label></a>");
        output.Print("<br>");
      }

      output.Print(base.LabeledCheckbox("live://property/affect-albedo", base.m_bOverridesAffectAlbedo, "Modify Albedo"));
      output.Print(base.LabeledCheckbox("live://property/affect-parameter", base.m_bOverridesAffectParameters, "Modify Parameters"));

      output.Print("<table cellpadding=2 cellspacing=1>");

      int row;
      int col;
      for (row = 0; row < numRows; row++)
      {
        output.Print("<tr bgcolor=" + Colors.PrimaryDark + ">");

        for (col = 0; col < numColumns; col++)
        {
          int materialIndex = row * numColumns + col;
          if (materialIndex >= numOverrides)
            break;

          int textureIndex = materialIndex * 3;
          
          bool bIsSelected = false;
          if (override)
          {
            bIsSelected = (override.baseTextureIndex == textureIndex);
          }

          if (bIsSelected)
            output.Print("<td bgcolor=" + Colors.White + ">");
          else
            output.Print("<td>");

          if (!bIsSelected)
            output.Print("<a href='live://override_set/" + textureIndex + "'>");

          output.Print("<img texturegroup='<kuid:414976:120000>' textureindex=" + (string)textureIndex + " width=24 height=24>");

          if(!bIsSelected)
            output.Print("</a>");

          output.Print("</td>");
        }

        output.Print("</tr>");
      }

      output.Print("</table>");
    }

    output.Print("</body></html>");
    return output.AsString();
  }

  public string GetIconKUIDString()
  {
    // return "<kuid:414976:103610>";
    return "<kuid:414976:103758>";
  }

  public int GetIconTextureIndex()
  {
    return 15;
  }

  public void ProcessMessage(string cmd)
  {
    if(TrainUtil.HasPrefix(cmd, "live://livery_set/"))
    {
      string command = Str.Tokens(cmd, "live://livery_set/")[0];
      if(command)
      {
        base.skinSelection = Str.UnpackInt(command);
        base.ConfigureSkins();
      }
    }
    else if(TrainUtil.HasPrefix(cmd, "live://override_select/"))
    {
      string command = Str.Tokens(cmd, "live://override_select/")[0];
      if(command)
      {
        overrideSelection = Str.UnpackInt(command);
      }
    }
    else if(TrainUtil.HasPrefix(cmd, "live://override_set/"))
    {
      string command = Str.Tokens(cmd, "live://override_set/")[0];
      if(command)
      {
        int baseTextureIndex = Str.UnpackInt(command);
        base.OverrideMaterial(overrideSelection, base.GetMaterialsPalette(), baseTextureIndex, 3);
      }
    }
    else if(cmd == "live://override_clear")
    {
      base.OverrideMaterial(overrideSelection, null, 0, 3);
    }
    else if (cmd == "live://property/affect-albedo")
    {
      base.m_bOverridesAffectAlbedo = !base.m_bOverridesAffectAlbedo;
      base.ConfigureSkins();
    }
    else if (cmd == "live://property/affect-parameter")
    {
      base.m_bOverridesAffectParameters = !base.m_bOverridesAffectParameters;
      base.ConfigureSkins();
    }

    base.RefreshBrowser();
  }
};