using System.ComponentModel.DataAnnotations;

namespace ItactSolutionPractical.Models.Entities
{
    public class Item : Auditable
    {
        [Key]
        public int ItemId { get; set; }
        public int CategoryId { get; set; }
        public virtual Category Category { get; set; }
        public string ItemName { get; set; }
        public decimal Price { get; set; }
    }
}
