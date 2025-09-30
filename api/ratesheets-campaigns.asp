<%@ Language=VBScript %>
<%
Response.ContentType = "application/json"
Response.Charset = "UTF-8"
Response.AddHeader "Access-Control-Allow-Origin", "*"

' Setup connection
strProvider = "Provider=SQLOLEDB;Data Source=100.100.100.243;Initial Catalog=FenetyTW;User ID=vbuser;Password=impimp"
Set objConn = server.createobject("ADODB.Connection")
objconn.CommandTimeout=90
objconn.ConnectionTimeout=60
objConn.Open strProvider

' Get distinct campaign codes
SQLCampaigns = "SELECT DISTINCT LEFT(pk_caid,4) code FROM campaigns ca inner join campaign_options co on co.caid=ca.code WHERE cyear>=year(getdate())-1 ORDER BY code"
set rsCampaigns = objconn.execute(SQLCampaigns)

' Start JSON output
Response.Write "{"
Response.Write """campaigns"":["

Dim first
first = True

If Not rsCampaigns.EOF Then
    Do While Not rsCampaigns.EOF
        If Not first Then Response.Write ","
        first = False
        
        Response.Write """" & rsCampaigns("code") & """"
        
        rsCampaigns.MoveNext
    Loop
End If

Response.Write "]}"

rsCampaigns.Close
objConn.Close
%>