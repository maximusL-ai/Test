#include <iostream>
#include <string>
using namespace std;
class RealEstate {
public:
    virtual ~RealEstate() {}
    virtual void Vivod() const = 0;
    virtual double CalculateTax() const = 0;
};
class Apartment : public RealEstate {
private:
    double area;
    int rooms;
    int floor;
public:
    void Set_area(double a) {
        if (a >= 10.0 && a <= 1000.0) {
            area = a;
        }
        else {
            cout << "Некорректная площадь. Установлено значение по умолчанию: 35.0 кв.м.\n";
            area = 35.0;
        }
    }
    void Set_rooms(int r) {
        if (r >= 1 && r <= 20) {
            rooms = r;
        }
        else {
            cout << " Некорректное кол-во комнат (" << r << "). Установлено значение по умолчанию: 1.\n";
            rooms = 1;
        }
    }
    void Set_floor(int f) {
        if (f >= 1 && f <= 100) {
            floor = f;
        }
        else {
            cout << " Некорректный этаж (" << f << "). Установлено значение по умолчанию: 1.\n";
            floor = 1;
        }
    }
    double Get_area() const { return area; }
    int Get_rooms() const { return rooms; }
    int Get_floor() const { return floor; }
    Apartment() {
        Set_area(35.0);
        Set_rooms(1);
        Set_floor(1);
    }
    Apartment(double a, int r) {
        Set_area(a);
        Set_rooms(r);
        Set_floor(1);
    }
    Apartment(double a, int r, int f) {
        Set_area(a);
        Set_rooms(r);
        Set_floor(f);
    }
    virtual ~Apartment() {}
    void Vivod() const override {
        cout << "Квартира: площадь = " << area << " кв.м, комнат = " << rooms << ", этаж = " << floor << endl;
    }
    double CalculateTax() const override {
        return area * 150.0; 
    }
    void Vivod(const string& ownerName) const {
        cout << "Владелец: " << ownerName << " | ";
        Vivod();
    }
    double Rent(double pricePerSqMeter) const {
        return area * pricePerSqMeter;
    }
};
class Penthouse : public Apartment {
private:
    double terraceArea;
public:
    void Set_TerraceArea(double t) {
        if (t >= 0.0 && t <= 500.0) {
            terraceArea = t;
        }
        else {
            cout << " Некорректная площадь террасы. Установлено: 15.0 кв.м.\n";
            terraceArea = 15.0;
        }
    }
    double getTerraceArea() const { return terraceArea; }
    Penthouse(double a, int r, int f, double t) : Apartment(a, r, f) {
        Set_TerraceArea(t);
    }
    void Vivod() const override {
        Apartment::Vivod();
        cout << "Дополнительно (Пентхаус): площадь террасы = " << terraceArea << " кв.м." << endl;
    }
    double CalculateTax() const override {
        return Apartment::CalculateTax() + (terraceArea * 200.0);
    }
};
class PrivateHouse : public RealEstate {
private:
    double houseArea;
    double landArea; 
public:
    PrivateHouse(double hArea, double lArea) {
        houseArea = (hArea >= 20.0 && hArea <= 2000.0) ? hArea : 80.0;
        landArea = (lArea >= 1.0 && lArea <= 500.0) ? lArea : 6.0;
    }
    void Vivod() const override {
        cout << "Частный дом: площадь дома = " << houseArea << " кв.м, участок = " << landArea << " сот." << endl;
    }
    double CalculateTax() const override {
        return (houseArea * 120.0) + (landArea * 500.0);
    }
};
int main() {
    setlocale(LC_ALL, "Russian");
    cout << " 1. Проверка конструкторов и вывода" << endl;
    Apartment flat1;
    Apartment flat2(54.5, 2);
    Apartment flat3(82.0, 3, 9);
    flat1.Vivod();
    flat2.Vivod("Дагиров С.К.");
    flat3.Vivod();
    cout << "\n2. Проверка расчёта аренды" << endl;
    double rent = flat3.Rent(1200.0);
    cout << "Стоимость аренды 3-комнатной квартиры: " << rent << " руб./мес." << endl;
    cout << "\n3. Проверка инкапсуляции и ограничений" << endl;
    flat1.Set_area(-50.0);
    flat1.Set_rooms(2);
    flat1.Set_floor(5);
    cout << "Обновлённые данные flat1 (через геттеры): "
        << flat1.Get_area() << " кв.м, " << flat1.Get_rooms() << " комн., " << flat1.Get_floor() << " этаж.\n";
    cout << "\n4. Проверка наследования и переопределения" << endl;
    Penthouse luxuryFlat(150.0, 4, 25, 45.5);
    luxuryFlat.Vivod();
    Apartment* ptr = &luxuryFlat;
    cout << "\nВызов через указатель базового класса (полиморфизм):" << endl;
    ptr->Vivod();
    cout << "\n5. Проверка абстрактного класса " << endl;
   
    PrivateHouse countryHouse(140.0, 12.0);
    RealEstate* properties[3] = { &flat3, &luxuryFlat, &countryHouse };
    for (int i = 0; i < 3; ++i) {
        properties[i]->Vivod();
        cout << "  Ежегодный налог на объект: " << properties[i]->CalculateTax() << " руб.\n";
    }
    return 0;
}