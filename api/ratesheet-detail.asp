<%@ Language=VBScript %>
<%
Response.ContentType = "application/json"
Response.Charset = "UTF-8"
Response.AddHeader "Access-Control-Allow-Origin", "*"

' Get campaign code parameter
Dim campaignCode
campaignCode = Request.QueryString("caid")

If campaignCode = "" Then
    Response.Write "{""error"":""No campaign code provided""}"
    Response.End
End If

' Setup connection
strProvider = "Provider=SQLOLEDB;Data Source=100.100.100.243;Initial Catalog=FenetyTW;User ID=vbuser;Password=impimp"
Set objConn = server.createobject("ADODB.Connection")
objconn.CommandTimeout=90
objconn.ConnectionTimeout=60
objConn.Open strProvider

' Build the query
Dim sql
sql = "select description, amount, tax_rate from campaign_options co "
sql = sql & "inner join (SELECT code, tax_rate FROM ("
sql = sql & "SELECT code, tax_rate, bstartdate, "
sql = sql & "ROW_NUMBER() OVER (PARTITION BY code, tax_rate ORDER BY bstartdate DESC) as rn "
sql = sql & "FROM campaigns WHERE status = 'a') ranked WHERE rn = 1) tr "
sql = sql & "on co.caid=tr.code "
sql = sql & "where caid='" & Replace(campaignCode, "'", "''") & "' "
sql = sql & "and ctype='b' and amount>0 order by opt_order"

On Error Resume Next
Set rs = objconn.Execute(sql)

If Err.Number <> 0 Then
    Response.Write "{""error"":""Database error: " & Replace(Err.Description, """", "\""") & """}"
    Response.End
End If

' Start JSON output
Response.Write "{"
Response.Write """campaignCode"":""" & campaignCode & ""","
Response.Write """items"":["

Dim first
first = True

If Not rs.EOF Then
    Do While Not rs.EOF
        If Not first Then Response.Write ","
        first = False
        
        Dim description, amount, taxRate, prePrice, taxAmount, taxLabel
        
        ' Get values
        description = rs("description") & ""
        amount = CDbl(rs("amount"))
        taxRate = CDbl(rs("tax_rate"))
        
        ' Remove content in brackets from description
        Dim bracketPos
        bracketPos = InStr(description, "(")
        If bracketPos > 0 Then
            description = Trim(Left(description, bracketPos - 1))
        End If
        
        ' Calculate prices
        prePrice = amount / (1 + (taxRate / 100))
        taxAmount = amount - prePrice
        
        ' Determine tax label
        If taxRate < 8 Then
            taxLabel = "GST"
        Else
            taxLabel = "HST"
        End If
        
        Response.Write "{"
        Response.Write """description"":""" & Replace(description, """", "\""") & ""","
        Response.Write """price"":" & FormatNumber(prePrice, 2, -1, 0, 0) & ","
        Response.Write """taxLabel"":""" & taxLabel & ""","
        Response.Write """taxAmount"":" & FormatNumber(taxAmount, 2, -1, 0, 0) & ","
        Response.Write """total"":" & FormatNumber(amount, 2, -1, 0, 0)
        Response.Write "}"
        
        rs.MoveNext
    Loop
End If

Response.Write "]}"

rs.Close
objConn.Close
%>