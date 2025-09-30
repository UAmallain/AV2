<%@ Language=VBScript %>
<%
On Error Resume Next
Response.ContentType = "application/json"
Response.Charset = "UTF-8"
Response.AddHeader "Access-Control-Allow-Origin", "*"
Response.Expires = 0

Dim dirType, dirPath
dirType = Request.QueryString("type")
dirPath = Request.QueryString("dir")

' Helper function to escape JSON strings
Function EscapeJSON(str)
    If IsNull(str) Then
        EscapeJSON = ""
    Else
        EscapeJSON = Replace(Replace(Replace(str, "\", "\\"), """", "\"""), vbCrLf, "\n")
    End If
End Function

' Helper function to URL encode file names
Function URLEncode(str)
    Dim i, c, result
    result = ""
    For i = 1 To Len(str)
        c = Mid(str, i, 1)
        Select Case c
            Case " "
                result = result & "%20"
            Case "#"
                result = result & "%23"
            Case "&"
                result = result & "%26"
            Case "+"
                result = result & "%2B"
            Case "="
                result = result & "%3D"
            Case "?"
                result = result & "%3F"
            Case "%"
                result = result & "%25"
            Case "("
                result = result & "%28"
            Case ")"
                result = result & "%29"
            Case "["
                result = result & "%5B"
            Case "]"
                result = result & "%5D"
            Case "{"
                result = result & "%7B"
            Case "}"
                result = result & "%7D"
            Case Else
                result = result & c
        End Select
    Next
    URLEncode = result
End Function

' Recursive function to list subdirectories for T2 and Business
Sub ListSubdirectoriesJSON(physicalPath, relativePath, excludePattern, isFirst)
    Dim fso, oFolder, subfolder, firstItem, newRelPath
    Set fso = CreateObject("Scripting.FileSystemObject")
    
    On Error Resume Next
    ' Get the current script's directory and go to site root
    Dim rootPath, resolvedPath
    ' Get the physical path of the current directory (api folder)
    rootPath = Server.MapPath(".")
    ' Go up one level to get to the site root (av2 folder)
    rootPath = fso.GetParentFolderName(rootPath)
    ' Ensure root path ends with backslash
    If Right(rootPath, 1) <> "\" Then
        rootPath = rootPath & "\"
    End If
    If Left(physicalPath, 1) = "/" Then
        resolvedPath = rootPath & Mid(physicalPath, 2)
    Else
        resolvedPath = rootPath & physicalPath
    End If
    ' Replace forward slashes with backslashes
    resolvedPath = Replace(resolvedPath, "/", "\")
    Set oFolder = fso.GetFolder(resolvedPath)
    If Err.Number <> 0 Then
        Response.Write """error"": ""Cannot access subdirectory - Path: " & physicalPath & ", Root: " & rootPath & ", Resolved: " & resolvedPath & ", Error: " & Err.Description & " (Number: " & Err.Number & ")"","
        Response.Write """subdirectories"": []"
        Exit Sub
    End If
    On Error GoTo 0
    
    firstItem = True
    For Each subfolder In oFolder.SubFolders
        ' Apply exclusion pattern if specified
        If excludePattern = "" Or InStr(LCase(subfolder.Name), excludePattern) = 0 Then
            If Not isFirst Or Not firstItem Then Response.Write ","
            ' Build relative path
            newRelPath = relativePath & "/" & subfolder.Name
            Response.Write "{"
            Response.Write """name"": """ & EscapeJSON(subfolder.Name) & ""","
            Response.Write """path"": """ & EscapeJSON(newRelPath) & ""","
            Response.Write """type"": ""folder"","
            Response.Write """children"": ["
            ListSubdirectoriesJSON physicalPath & "/" & subfolder.Name, newRelPath, excludePattern, True
            Response.Write "]"
            Response.Write "}"
            firstItem = False
            isFirst = False
        End If
    Next
    
    Set oFolder = Nothing
    Set fso = Nothing
End Sub

' List files in a directory
Sub ListFilesJSON(physicalPath, relativePath)
    Dim fso, oFolder, oFile, firstItem, webPath
    Set fso = CreateObject("Scripting.FileSystemObject")
    
    On Error Resume Next
    ' Get the current script's directory and go to site root
    Dim rootPath, resolvedPath
    ' Get the physical path of the current directory (api folder)
    rootPath = Server.MapPath(".")
    ' Go up one level to get to the site root (av2 folder)
    rootPath = fso.GetParentFolderName(rootPath)
    ' Ensure root path ends with backslash
    If Right(rootPath, 1) <> "\" Then
        rootPath = rootPath & "\"
    End If
    If Left(physicalPath, 1) = "/" Then
        resolvedPath = rootPath & Mid(physicalPath, 2)
    Else
        resolvedPath = rootPath & physicalPath
    End If
    ' Replace forward slashes with backslashes
    resolvedPath = Replace(resolvedPath, "/", "\")
    Set oFolder = fso.GetFolder(resolvedPath)
    If Err.Number <> 0 Then
        Response.Write """error"": ""Cannot access directory - Path: " & physicalPath & ", Root: " & rootPath & ", Resolved: " & resolvedPath & ", Error: " & Err.Description & " (Number: " & Err.Number & ")"","
        Response.Write """files"": []"
        Exit Sub
    End If
    On Error GoTo 0
    
    Response.Write """files"": ["
    firstItem = True
    For Each oFile In oFolder.Files
        ' Skip Thumbs.db files
        If LCase(oFile.Name) <> "thumbs.db" Then
            If Not firstItem Then Response.Write ","
            
            ' Build the complete web path - include site path
            webPath = "/tsr/av2/docs/reports/" & relativePath & "/" & URLEncode(oFile.Name)
            
            Response.Write "{"
            Response.Write """name"": """ & EscapeJSON(oFile.Name) & ""","
            Response.Write """path"": """ & EscapeJSON(webPath) & ""","
            Response.Write """size"": " & oFile.Size & ","
            Response.Write """modified"": """ & oFile.DateLastModified & """"
            Response.Write "}"
            firstItem = False
        End If
    Next
    Response.Write "]"
    
    Set oFolder = Nothing
    Set fso = Nothing
End Sub

Response.Write "{"

Select Case dirType
    Case "t1", "tier1"
        ' T1/Tier 1 - Fixed directory structure
        Response.Write """type"": ""tier1"","
        Response.Write """directories"": ["
        Response.Write "{""name"": ""Miscellaneous"", ""dir"": ""misc""},"
        Response.Write "{""name"": ""Daily Reports"", ""dir"": ""daily""}"
        Response.Write "],"
        
        ' Get the actual path for the selected directory
        Dim physicalPath, relativePath
        Select Case dirPath
            Case "misc"
                physicalPath = "/docs/reports/tier 1/misc"
                relativePath = "tier 1/misc"
            Case "daily"
                physicalPath = "/docs/reports/tier 1/daily"
                relativePath = "tier 1/daily"
            Case Else
                physicalPath = "/docs/reports/tier 1"
                relativePath = "tier 1"
        End Select
        
        Response.Write """currentDir"": """ & dirPath & ""","
        Response.Write """physicalPath"": """ & physicalPath & ""","
        Response.Write """relativePath"": """ & relativePath & ""","
        ListFilesJSON physicalPath, relativePath
        
    Case "t2", "tier2"
        ' T2/Tier 2 - Dynamic subdirectories with exclusion
        Response.Write """type"": ""tier2"","
        Response.Write """rootPath"": ""tier 2/"","
        
        If dirPath = "" Then 
            dirPath = "tier 2"
        End If
        
        Response.Write """currentPath"": """ & EscapeJSON(dirPath) & ""","
        Response.Write """subdirectories"": ["
        ListSubdirectoriesJSON "/docs/reports/tier 2", "tier 2", "000", True
        Response.Write "],"
        ListFilesJSON "/docs/reports/" & dirPath, dirPath
        
    Case "t4", "business"
        ' T4/Business - Dynamic subdirectories
        Response.Write """type"": ""business"","
        Response.Write """rootPath"": ""tier 4/"","
        
        If dirPath = "" Then
            dirPath = "tier 4"
        ElseIf InStr(dirPath, "tier 4") = 0 Then
            ' If dirPath doesn't contain "tier 4", prepend it
            dirPath = "tier 4/" & dirPath
        End If
        
        Response.Write """currentPath"": """ & EscapeJSON(dirPath) & ""","
        Response.Write """debugInfo"": {"
        Response.Write """dirPath"": """ & dirPath & ""","
        Response.Write """physicalPath"": ""/docs/reports/" & dirPath & ""","
        Response.Write """subdirPath"": ""/docs/reports/tier 4"""
        Response.Write "},"
        Response.Write """subdirectories"": ["
        ListSubdirectoriesJSON "/docs/reports/tier 4", "tier 4", "", True
        Response.Write "],"
        ListFilesJSON "/docs/reports/" & dirPath, dirPath
        
    Case Else
        Response.Write """error"": ""Invalid directory type"""
End Select

Response.Write "}"

If Err.Number <> 0 Then
    Response.Clear()
    Dim errorPath, errorMapped, errorResolved
    errorPath = ""
    errorMapped = ""
    errorResolved = ""
    
    ' Try to get the full path that caused the error
    On Error Resume Next
    Select Case dirType
        Case "t1", "tier1"
            Select Case dirPath
                Case "misc"
                    errorPath = "/docs/reports/tier 1/misc"
                Case "daily"
                    errorPath = "/docs/reports/tier 1/daily"
                Case Else
                    errorPath = "/docs/reports/tier 1"
            End Select
        Case "t2", "tier2"
            errorPath = "/docs/reports/" & dirPath
        Case "t4", "business"
            errorPath = "/docs/reports/" & dirPath
    End Select
    
    If errorPath <> "" Then
        Dim rootPath, fso
        Set fso = CreateObject("Scripting.FileSystemObject")
        ' Get the physical path of the current directory (api folder)
        rootPath = Server.MapPath(".")
        ' Go up one level to get to the site root (av2 folder)
        rootPath = fso.GetParentFolderName(rootPath)
        ' Ensure root path ends with backslash
        If Right(rootPath, 1) <> "\" Then
            rootPath = rootPath & "\"
        End If
        If Left(errorPath, 1) = "/" Then
            errorResolved = rootPath & Mid(errorPath, 2)
        Else
            errorResolved = rootPath & errorPath
        End If
        ' Replace forward slashes with backslashes
        errorResolved = Replace(errorResolved, "/", "\")
        errorMapped = errorPath
        Set fso = Nothing
    End If
    
    Response.Write "{""error"": ""ASP Error: " & Err.Description & " (Number: " & Err.Number & ")"","
    Response.Write """type"": """ & dirType & ""","
    Response.Write """dir"": """ & dirPath & ""","
    Response.Write """attemptedPath"": """ & errorPath & ""","
    Response.Write """mappedPath"": """ & errorMapped & ""","
    Response.Write """resolvedPath"": """ & Replace(errorResolved, "\", "\\") & ""","
    Response.Write """serverPath"": """ & Replace(Server.MapPath("/"), "\", "\\") & """}"
End If
%>