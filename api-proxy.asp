<%
' API Proxy - Forwards requests from the web server to the API server
' This bypasses CORS issues by making server-to-server requests

Option Explicit
Response.Buffer = True

' Get the API endpoint from query string
Dim endpoint, method, apiUrl, objHTTP, responseText
endpoint = Request.QueryString("endpoint")
method = Request.ServerVariables("REQUEST_METHOD")

If endpoint = "" Then
    Response.Status = "400 Bad Request"
    Response.Write "Missing endpoint parameter"
    Response.End
End If

' Construct the full API URL
apiUrl = "http://10.100.100.105:5000/api/" & endpoint

' Create server HTTP request
Set objHTTP = Server.CreateObject("MSXML2.ServerXMLHTTP")
On Error Resume Next

' Open connection with the same method as the incoming request
objHTTP.Open method, apiUrl, False

' Forward any JSON content type
If Request.ContentType = "application/json" Then
    objHTTP.setRequestHeader "Content-Type", "application/json"
End If

' Send the request (with body if POST/PUT)
If method = "POST" Or method = "PUT" Then
    objHTTP.send Request.BinaryRead(Request.TotalBytes)
Else
    objHTTP.send
End If

If Err.Number <> 0 Then
    Response.Status = "500 Internal Server Error"
    Response.Write "Error connecting to API: " & Err.Description
    Response.End
End If

' Get the response
responseText = objHTTP.responseText

' Set response headers
Response.ContentType = objHTTP.getResponseHeader("Content-Type")
Response.Status = objHTTP.status & " " & objHTTP.statusText

' Enable CORS for the proxy
Response.AddHeader "Access-Control-Allow-Origin", "*"
Response.AddHeader "Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS"
Response.AddHeader "Access-Control-Allow-Headers", "Content-Type"

' Handle preflight
If method = "OPTIONS" Then
    Response.Status = "200 OK"
    Response.End
End If

' Return the API response
Response.Write responseText

Set objHTTP = Nothing
%>