namespace AV2.API.Models
{
    public class Contact
    {
        public string PkCid { get; set; }
        public string MainPhone { get; set; }
        public string Company { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
    }

    public class ContactSearchResponse
    {
        public List<Contact> Results { get; set; } = new List<Contact>();
        public string Status { get; set; } = "success";
        public string Message { get; set; }
    }

    public class CallRecord
    {
        public string ListId { get; set; }
        public string Disposition { get; set; }
        public string Date { get; set; }
        public string TotDials { get; set; }
        public string LockStatus { get; set; }
        public string CbDate { get; set; }
        public string Tsr { get; set; }
        public string Tval { get; set; }
        public string Htval { get; set; }
        public string Hval { get; set; }
    }

    public class ProjectSearchResponse
    {
        public List<CallRecord> Results { get; set; } = new List<CallRecord>();
        public string Status { get; set; }
        public string Message { get; set; }
        public string Campaign { get; set; }
        public string Number { get; set; }
    }
}