<%@ Language=VBScript %>
<%
Response.ContentType = "application/json"
Response.Charset = "UTF-8"
Response.AddHeader "Access-Control-Allow-Origin", "*"
Response.Expires = 0

' Get parameters
Dim searchType
searchType = Request.QueryString("type")

Response.Write "{"

If searchType = "contact" Then
    ' Get search query
    Dim strSearch
    strSearch = Replace(Request.QueryString("q"), "'", "''")
    
    ' Connect to FenetyTW database
    Dim connContacts
    Set connContacts = Server.CreateObject("ADODB.Connection")
    connContacts.Open "Provider=SQLOLEDB;Data Source=dbsrv1;Initial Catalog=FenetyTW;User ID=portaluser;Password=portaluser"
    
    ' Search for contacts
    Dim sqlContact, rsContact
    sqlContact = "SELECT pk_cid, main_phone, company, fname, lname FROM CONTACTS WHERE (MAIN_PHONE LIKE '%" & strSearch & "%' OR COMPANY LIKE '%" & strSearch & "%') AND CONTACT_TYPE='B'"
    
    Set rsContact = connContacts.Execute(sqlContact)
    
    Response.Write """results"": ["
    
    Dim firstContact
    firstContact = True
    
    While Not rsContact.EOF
        If Not firstContact Then Response.Write ","
        Response.Write "{"
        Response.Write """pk_cid"": """ & rsContact("pk_cid") & ""","
        Response.Write """main_phone"": """ & Replace(rsContact("main_phone") & "", """", "\""") & ""","
        Response.Write """company"": """ & Replace(rsContact("company") & "", """", "\""") & ""","
        Response.Write """fname"": """ & Replace(rsContact("fname") & "", """", "\""") & ""","
        Response.Write """lname"": """ & Replace(rsContact("lname") & "", """", "\""") & """"
        Response.Write "}"
        firstContact = False
        rsContact.MoveNext
    Wend
    
    Response.Write "],"
    Response.Write """status"": ""success"""
    
    rsContact.Close
    connContacts.Close
    
ElseIf searchType = "called" Then
    ' Get parameters
    Dim campaign, ctype, number, dbname
    campaign = Trim(Request.QueryString("campaign") & "")
    ctype = UCase(Trim(Request.QueryString("ctype") & ""))
    number = Trim(Request.QueryString("number") & "")
    
    
    ' Build database name
    dbname = "Voicenet_" & ctype & campaign
    
    ' Check if database exists
    Dim connMaster, rsExists
    Set connMaster = Server.CreateObject("ADODB.Connection")
    connMaster.Open "Provider=SQLOLEDB;Data Source=dbsrv1;User ID=portaluser;Password=portaluser;Initial Catalog=master"
    
    Set rsExists = connMaster.Execute("SELECT * FROM sysdatabases WHERE name='" & dbname & "'")
    
    If Not rsExists.EOF Then
        ' Database exists - close master connection
        rsExists.Close
        connMaster.Close
        
        ' Connect to campaign database
        Dim connCampaign, rsCalled, sql
        Set connCampaign = Server.CreateObject("ADODB.Connection")
        connCampaign.Open "Provider=SQLOLEDB;Data Source=dbsrv1;User ID=portaluser;Password=portaluser;Initial Catalog=" & dbname
        
        ' Query for the number using the correct join and destinationroute field
        sql = "SELECT ls.listid, dp.disposition as Dispn, dp.callstart as Date, ls.totalattempts as totdials, " & _
              "ls.lockstatus, ls.callback as CB_date, ls.enterpriseagentid as TSR, ls.tval, ls.htval, ls.hval " & _
              "FROM disposition dp " & _
              "INNER JOIN list ls ON ls.enterpriselistid = dp.enterpriselistid " & _
              "WHERE RIGHT(dp.destinationroute, 7) = '" & number & "' " & _
              "ORDER BY dp.callstart DESC"
        
        Set rsCalled = connCampaign.Execute(sql)
        
        ' Build results array
        Response.Write """results"": ["
        
        Dim first
        first = True
        
        While Not rsCalled.EOF
            If Not first Then Response.Write ","
            Response.Write "{"
            Response.Write """listid"": """ & rsCalled("listid") & ""","
            Response.Write """disposition"": """ & rsCalled("Dispn") & ""","
            Response.Write """date"": """ & rsCalled("Date") & ""","
            Response.Write """totdials"": """ & rsCalled("totdials") & ""","
            Response.Write """lockstatus"": """ & rsCalled("lockstatus") & ""","
            Response.Write """cb_date"": """ & rsCalled("CB_date") & ""","
            Response.Write """tsr"": """ & rsCalled("TSR") & ""","
            Response.Write """tval"": """ & rsCalled("tval") & ""","
            Response.Write """htval"": """ & rsCalled("htval") & ""","
            Response.Write """hval"": """ & rsCalled("hval") & """"
            Response.Write "}"
            first = False
            rsCalled.MoveNext
        Wend
        
        Response.Write "],"
        Response.Write """status"": ""success"","
        Response.Write """campaign"": """ & campaign & ""","
        Response.Write """number"": """ & number & """"
        
        rsCalled.Close
        connCampaign.Close
    Else
        ' Database doesn't exist
        rsExists.Close
        connMaster.Close
        
        Response.Write """results"": [],"
        Response.Write """status"": ""error"","
        Response.Write """message"": """ & UCase(campaign) & " database does not exist."","
        Response.Write """campaign"": """ & campaign & ""","
        Response.Write """number"": """ & number & """"
    End If
    
Else
    Response.Write """status"": ""error"","
    Response.Write """message"": ""Invalid search type"""
End If

Response.Write "}"
%>