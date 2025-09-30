<%@ Language=VBScript %>
<%
Response.ContentType = "application/json"
Response.Charset = "UTF-8"
Response.AddHeader "Access-Control-Allow-Origin", "*"

' Get parameters
Dim zone, usedate, period
zone = Request.QueryString("zone")
If zone = "" Then zone = "A"

usedate = Request.QueryString("date")
period = Request.QueryString("period")
If period = "" Then period = "daily"

' Build API URL
Dim apiUrl
apiUrl = "http://10.100.100.105:5000/api/teamsales/sales?zone=" & zone & "&period=" & period

' Add date if provided
If usedate <> "" Then
    apiUrl = apiUrl & "&date=" & usedate
End If

' Call the C# API
Dim objXMLHTTP, strResponse
Set objXMLHTTP = Server.CreateObject("MSXML2.ServerXMLHTTP")
objXMLHTTP.Open "GET", apiUrl, False
objXMLHTTP.Send

strResponse = objXMLHTTP.ResponseText
Set objXMLHTTP = Nothing

' Return the API response
Response.Write strResponse
%>